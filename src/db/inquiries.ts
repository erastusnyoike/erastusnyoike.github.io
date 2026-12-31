import { and, desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import { inquiries, inquiryNotes, users } from './schema.ts';

const OWNER_EMAIL = 'actuarynyoike@gmail.com';
export const ALLOWED_STATUSES = ['new', 'reviewing', 'scheduled', 'closed'] as const;
export type InquiryStatus = (typeof ALLOWED_STATUSES)[number];

export function isValidStatus(value: string): value is InquiryStatus {
  return (ALLOWED_STATUSES as readonly string[]).includes(value);
}

export interface UpsertUserInput {
  uid: string;
  email: string;
  displayName?: string;
  emailVerified?: boolean;
}

export async function getOrCreateUser(input: UpsertUserInput) {
  const isOwnerAdmin =
    Boolean(input.emailVerified) &&
    input.email.trim().toLowerCase() === OWNER_EMAIL;

  try {
    const [existing] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.uid, input.uid))
      .limit(1);

    const role = isOwnerAdmin ? 'admin' : existing?.role ?? 'user';

    const [row] = await db
      .insert(users)
      .values({
        uid: input.uid,
        email: input.email.trim(),
        displayName: (input.displayName ?? '').trim().slice(0, 120),
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: input.email.trim(),
          displayName: (input.displayName ?? '').trim().slice(0, 120),
          role,
        },
      })
      .returning();

    return row;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to complete your request right now. Please try again later.', {
      cause: error,
    });
  }
}

export interface CreateInquiryInput {
  userId: number | null;
  name: string;
  email: string;
  engagement: string;
  service: string;
  message: string;
}

export async function createInquiry(input: CreateInquiryInput) {
  try {
    const [row] = await db
      .insert(inquiries)
      .values({
        userId: input.userId,
        name: input.name,
        email: input.email,
        engagement: input.engagement,
        service: input.service,
        message: input.message,
        status: 'new',
      })
      .returning({
        id: inquiries.id,
        status: inquiries.status,
        engagement: inquiries.engagement,
        service: inquiries.service,
        createdAt: inquiries.createdAt,
      });

    return row;
  } catch (error) {
    console.error('Database inquiry insert failed:', error);
    throw new Error('Unable to save your enquiry right now. Please try again later.', {
      cause: error,
    });
  }
}

export async function listInquiriesForUser(uid: string, role: string) {
  try {
    const isAdmin = role === 'admin';
    const baseQuery = db
      .select({
        id: inquiries.id,
        userId: inquiries.userId,
        name: inquiries.name,
        email: inquiries.email,
        engagement: inquiries.engagement,
        service: inquiries.service,
        message: inquiries.message,
        status: inquiries.status,
        createdAt: inquiries.createdAt,
        updatedAt: inquiries.updatedAt,
      })
      .from(inquiries);

    const rows = isAdmin
      ? await baseQuery.orderBy(desc(inquiries.createdAt)).limit(200)
      : await baseQuery
          .innerJoin(users, eq(inquiries.userId, users.id))
          .where(eq(users.uid, uid))
          .orderBy(desc(inquiries.createdAt))
          .limit(100);

    if (rows.length === 0) {
      return [];
    }

    const ids = rows.map((r) => r.id);
    const notesRows = await db
      .select({
        id: inquiryNotes.id,
        inquiryId: inquiryNotes.inquiryId,
        body: inquiryNotes.body,
        createdAt: inquiryNotes.createdAt,
        authorName: users.displayName,
        authorEmail: users.email,
      })
      .from(inquiryNotes)
      .innerJoin(users, eq(inquiryNotes.authorId, users.id))
      .where(inArray(inquiryNotes.inquiryId, ids))
      .orderBy(desc(inquiryNotes.createdAt));

    const notesByInquiry = new Map<number, typeof notesRows>();
    for (const note of notesRows) {
      const bucket = notesByInquiry.get(note.inquiryId);
      if (bucket) {
        bucket.push(note);
      } else {
        notesByInquiry.set(note.inquiryId, [note]);
      }
    }

    return rows.map((row) => ({
      ...row,
      notes: (notesByInquiry.get(row.id) ?? []).map((n) => ({
        id: n.id,
        body: n.body,
        author: n.authorName || n.authorEmail,
        createdAt: n.createdAt,
      })),
    }));
  } catch (error) {
    console.error('Database inquiry list failed:', error);
    throw new Error('Unable to load enquiries right now. Please try again later.', {
      cause: error,
    });
  }
}

export async function updateInquiryStatus(
  id: number,
  status: InquiryStatus,
  userId: number,
  isAdmin: boolean,
) {
  try {
    const condition = isAdmin
      ? eq(inquiries.id, id)
      : and(eq(inquiries.id, id), eq(inquiries.userId, userId));

    const [updated] = await db
      .update(inquiries)
      .set({ status, updatedAt: new Date() })
      .where(condition)
      .returning({
        id: inquiries.id,
        status: inquiries.status,
        updatedAt: inquiries.updatedAt,
      });

    return updated ?? null;
  } catch (error) {
    console.error('Database inquiry status update failed:', error);
    throw new Error('Unable to update enquiry right now. Please try again later.', {
      cause: error,
    });
  }
}

export async function addInquiryNote(
  inquiryId: number,
  authorId: number,
  body: string,
  isAdmin: boolean,
) {
  try {
    const condition = isAdmin
      ? eq(inquiries.id, inquiryId)
      : and(eq(inquiries.id, inquiryId), eq(inquiries.userId, authorId));

    const [target] = await db
      .select({ id: inquiries.id })
      .from(inquiries)
      .where(condition)
      .limit(1);

    if (!target) {
      return null;
    }

    const [note] = await db
      .insert(inquiryNotes)
      .values({ inquiryId, authorId, body })
      .returning({
        id: inquiryNotes.id,
        inquiryId: inquiryNotes.inquiryId,
        body: inquiryNotes.body,
        createdAt: inquiryNotes.createdAt,
      });

    await db
      .update(inquiries)
      .set({ updatedAt: new Date() })
      .where(eq(inquiries.id, inquiryId));

    return note;
  } catch (error) {
    console.error('Database inquiry note insert failed:', error);
    throw new Error('Unable to save note right now. Please try again later.', {
      cause: error,
    });
  }
}

export async function deleteInquiry(
  id: number,
  userId: number,
  isAdmin: boolean,
) {
  try {
    const condition = isAdmin
      ? eq(inquiries.id, id)
      : and(eq(inquiries.id, id), eq(inquiries.userId, userId));

    const [deleted] = await db
      .delete(inquiries)
      .where(condition)
      .returning({ id: inquiries.id });

    return deleted ?? null;
  } catch (error) {
    console.error('Database inquiry delete failed:', error);
    throw new Error('Unable to delete enquiry right now. Please try again later.', {
      cause: error,
    });
  }
}
