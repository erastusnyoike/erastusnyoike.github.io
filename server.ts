import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  addInquiryNote,
  createInquiry,
  deleteInquiry,
  getOrCreateUser,
  isValidStatus,
  listInquiriesForUser,
  updateInquiryStatus,
} from './src/db/inquiries.ts';
import { runSiteAssistant } from './src/lib/assistant.ts';
import { publicFirebaseConfig } from './src/lib/firebase-admin.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, 'public');

const app = express();
const PORT = Number(process.env['PORT']) || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '64kb' }));

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
}

function parsePositiveInt(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

// Public Firebase client configuration (non-secret web identifiers only)
app.get('/api/auth-config', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(publicFirebaseConfig);
});

// Submit a new project enquiry (public; links to signed-in user when Bearer token is present)
app.post('/api/inquiries', optionalAuth, async (req: AuthRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const engagement = typeof body.engagement === 'string' ? body.engagement.trim() : '';
  const service = typeof body.service === 'string' ? body.service.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || name.length > 160) {
    res.status(400).json({ error: 'Please provide your name or organisation (up to 160 characters).' });
    return;
  }
  if (!email || !isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (engagement.length > 140) {
    res.status(400).json({ error: 'Engagement option is too long.' });
    return;
  }
  if (service.length > 160) {
    res.status(400).json({ error: 'Service area is too long.' });
    return;
  }
  if (!message || message.length > 5000) {
    res.status(400).json({ error: 'Please enter a brief project description (up to 5,000 characters).' });
    return;
  }

  try {
    let userId: number | null = null;
    if (req.user?.uid) {
      const userRecord = await getOrCreateUser({
        uid: req.user.uid,
        email: req.user.email ?? email,
        displayName: typeof req.user.name === 'string' ? req.user.name : name,
        emailVerified: Boolean(req.user.email_verified),
      });
      userId = userRecord.id;
    }

    const inquiry = await createInquiry({
      userId,
      name,
      email,
      engagement,
      service: service || 'General enquiry',
      message,
    });

    res.status(201).json({ inquiry });
  } catch (error) {
    console.error('Failed to create inquiry:', error);
    const messageText = error instanceof Error ? error.message : 'Unable to save your enquiry right now.';
    res.status(500).json({ error: messageText });
  }
});

// List enquiries for the signed-in user (owner admin sees all)
app.get('/api/inquiries', requireAuth, async (req: AuthRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const displayName = typeof req.user!.name === 'string' ? req.user!.name : '';
    const userRecord = await getOrCreateUser({
      uid,
      email,
      displayName,
      emailVerified: Boolean(req.user!.email_verified),
    });

    const rows = await listInquiriesForUser(uid, userRecord.role);
    res.json({
      user: {
        email: userRecord.email,
        displayName: userRecord.displayName,
        role: userRecord.role,
      },
      inquiries: rows,
    });
  } catch (error) {
    console.error('Failed to fetch inquiries:', error);
    const messageText = error instanceof Error ? error.message : 'Unable to load enquiries right now.';
    res.status(500).json({ error: messageText });
  }
});

// Update inquiry status (admin only)
app.patch('/api/inquiries/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const id = parsePositiveInt(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({ error: 'Invalid enquiry ID.' });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const status = typeof body.status === 'string' ? body.status.trim().toLowerCase() : '';
  if (!isValidStatus(status)) {
    res.status(400).json({ error: 'Status must be new, reviewing, scheduled, or closed.' });
    return;
  }

  try {
    const userRecord = await getOrCreateUser({
      uid: req.user!.uid,
      email: req.user!.email ?? '',
      displayName: typeof req.user!.name === 'string' ? req.user!.name : '',
      emailVerified: Boolean(req.user!.email_verified),
    });

    if (userRecord.role !== 'admin') {
      res.status(403).json({ error: 'Only the site owner can update enquiry status.' });
      return;
    }

    const updated = await updateInquiryStatus(id, status, userRecord.id, true);
    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    res.json({ inquiry: updated });
  } catch (error) {
    console.error('Failed to update inquiry:', error);
    const messageText = error instanceof Error ? error.message : 'Unable to update enquiry right now.';
    res.status(500).json({ error: messageText });
  }
});

// Add a follow-up note to an inquiry (owner admin or inquiry creator)
app.post('/api/inquiries/:id/notes', requireAuth, async (req: AuthRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const id = parsePositiveInt(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({ error: 'Invalid enquiry ID.' });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const noteBody = typeof body.body === 'string' ? body.body.trim() : '';
  if (!noteBody || noteBody.length > 2000) {
    res.status(400).json({ error: 'Please enter a note (up to 2,000 characters).' });
    return;
  }

  try {
    const userRecord = await getOrCreateUser({
      uid: req.user!.uid,
      email: req.user!.email ?? '',
      displayName: typeof req.user!.name === 'string' ? req.user!.name : '',
      emailVerified: Boolean(req.user!.email_verified),
    });

    const note = await addInquiryNote(id, userRecord.id, noteBody, userRecord.role === 'admin');
    if (!note) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    res.status(201).json({
      note: {
        ...note,
        author: userRecord.displayName || userRecord.email,
      },
    });
  } catch (error) {
    console.error('Failed to add inquiry note:', error);
    const messageText = error instanceof Error ? error.message : 'Unable to save note right now.';
    res.status(500).json({ error: messageText });
  }
});

// Delete an inquiry (owner admin or inquiry creator)
app.delete('/api/inquiries/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const id = parsePositiveInt(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({ error: 'Invalid enquiry ID.' });
    return;
  }

  try {
    const userRecord = await getOrCreateUser({
      uid: req.user!.uid,
      email: req.user!.email ?? '',
      displayName: typeof req.user!.name === 'string' ? req.user!.name : '',
      emailVerified: Boolean(req.user!.email_verified),
    });

    const deleted = await deleteInquiry(id, userRecord.id, userRecord.role === 'admin');
    if (!deleted) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    res.json({ deletedId: deleted.id });
  } catch (error) {
    console.error('Failed to delete inquiry:', error);
    const messageText = error instanceof Error ? error.message : 'Unable to delete enquiry right now.';
    res.status(500).json({ error: messageText });
  }
});

// Live AI assistant endpoint powered by Gemini (Interactions API) on server-side
app.all('/api/chat', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const mode = typeof body.mode === 'string' && body.mode.trim().toLowerCase() === 'rewrite' ? 'rewrite' : 'chat';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const rewriteText = typeof body.text === 'string' ? body.text.trim() : '';
  const audience =
    typeof body.audience === 'string' && body.audience.trim()
      ? body.audience.trim().slice(0, 120)
      : 'a professional website audience';

  if (mode === 'rewrite') {
    if (!rewriteText) {
      res.status(400).json({ error: 'Text is required for rewrite mode.' });
      return;
    }
    if (rewriteText.length > 4000) {
      res.status(413).json({ error: 'Text is too long.' });
      return;
    }
  } else {
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }
    if (message.length > 4000) {
      res.status(413).json({ error: 'Message is too long.' });
      return;
    }
  }

  const language = typeof body.language === 'string' ? body.language.trim().slice(0, 16) : 'us';

  const result = await runSiteAssistant(
    mode,
    mode === 'rewrite' ? rewriteText : message,
    audience,
    language,
  );

  if (result.status !== 200 || !result.answer) {
    res.status(result.status).json({
      error: result.error ?? 'Unable to generate a response right now.',
    });
    return;
  }

  res.status(200).json({ answer: result.answer });
});

// Block access to private raw attachment folder
app.use('/assets/aistudio', (_req: Request, res: Response) => {
  res.status(403).send('Forbidden');
});

// Serve static assets from ./public (index.html, robots.txt, sitemap.xml, llms.txt, images)
app.use(
  express.static(publicDir, {
    extensions: ['html'],
    index: 'index.html',
  }),
);

// Serve 404 for missing static assets instead of HTML fallback
app.get('*', (req: Request, res: Response) => {
  if (path.extname(req.path)) {
    res.status(404).send('Not Found');
    return;
  }
  res.status(404).sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
