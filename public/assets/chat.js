/* Website AI Assistant: uses /api/chat (server-side Gemini or Cloudflare Workers AI) with fully localized verified KB fallback across all 11 site languages. */
(function () {
  "use strict";

  if (document.getElementById("egnChatLauncher")) return;

  var TOPICS = [
    { id: "services", href: "/services/" },
    { id: "credentials", href: "/credentials/" },
    { id: "caseThemes", href: "/research/#consulting" },
    { id: "capstone", href: "/capstone/" },
    { id: "hire", href: "/contact/?call=scoping#scoping-call" }
  ];

  var MATCHERS = [
    { id: "hire", re: /\b(how to hire|hire|hiring|engage|engagement|start a project|work with|process|proposal|scoping|starter|retainer|turnaround|response time|pricing|cost|rate|fee|call|schedule|book|embaucher|tarif|contratar|precio|engagieren|beauftragen|preis|kuajiri|bei|найм|нанять|стоимость)\b|採用|依頼|料金|雇う|雇用|聘请|雇佣|收费|توظيف|تعاقد|أسعار/i },
    { id: "caseThemes", re: /\b(case theme|case themes|anonymized|anonymised|études de cas|casos anonimizados|fallthemen|temas de caso|mimaraba|темы кейсов)\b|事例テーマ|匿名|案例主题|مواضيع الحالات/i },
    { id: "services", re: /\b(service|services|offer|advisory|consult|services proposés|servicios|leistungen|dienstleistungen|serviços|huduma|услуги)\b|サービス|提供|服务|خدمات/i },
    { id: "capstone", re: /\b(capstone|690|option|options|volatility|ndx|nasdaq|hmm|garch|vxn|sharpe|sortino|var|expected shortfall|drawdown|monte carlo|mémoire|tesina|abschlussarbeit|dissertação|tasnifu|диплом|выпускная)\b|最終課題|キャップストーン|毕业论文|顶点项目|مشروع التخرج/i },
    { id: "credentials", re: /\b(credential|credentials|degree|education|qualif|cert|certificate|badge|credly|worldquant|wqu|kisii|kasneb|cifa|csia|chegg|accenture|forage|foundation|mscfe|actuarial|diplôme|credenciales|abschlüsse|credenciais|vyeti|квалификац|дипломы)\b|資格|学歴|证书|学历|资质|الشهادات|المؤهلات/i },
    { id: "transcript", re: /\b(transcript|course|courses|grade|grades|gpa|average|record|academic|marks|credit|credits|relevé|expediente|notenspiegel|histórico|rekodi|выписка|оценки)\b|成績|履修|成绩单|课程|كشف الدرجات/i },
    { id: "research", re: /\b(research|project|projects|portfolio|churn|audit|procurement|biostat|clinical|lab|adsl|study|studies|recherche|investigación|forschung|pesquisa|utafiti|исследован)\b|研究|プロジェクト|实验室|项目|بحث|مشاريع/i },
    { id: "tools", re: /\b(tool|tools|stack|software|python|rstudio|sql|mongodb|sqlite|access|excel|power bi|tableau|plotly|dash|spss|sas|jmp|stata|minitab|bootstrap|resampling|bayesian|skill|skills|method|methods|outils|herramientas|werkzeuge|ferramentas|zana|инструменты|навыки)\b|ツール|スキル|工具|技能|أدوات|مهارات/i },
    { id: "experience", re: /\b(experience|career|work|employer|job|history|background|bank|sacco|teacher|treasurer|amica|kiiri|cba|expérience|experiencia|erfahrung|experiência|uzoefu|опыт|карьера)\b|経歴|職歴|经验|工作经历|الخبرة/i },
    { id: "notes", re: /\b(note|notes|look-ahead|label switching|bias|regime|tail risk|notes techniques|notas técnicas|technische hinweise|заметки)\b|技術ノート|技术笔记|ملاحظات تقنية/i },
    { id: "contact", re: /\b(contact|email|mail|whatsapp|phone|reach|location|where|timezone|remote|privacy|reference|references|referee|contacter|contacto|kontakt|contato|mawasiliano|контакт)\b|連絡|問い合わせ|联系|联系方式|تواصل|اتصل/i },
    { id: "greeting", re: /^(hi|hello|hey|good morning|good afternoon|good evening|bonjour|salut|hola|hallo|guten tag|olá|oi|habari|jambo|привет|здравствуйте|你好|こんにちは|مرحبا)\b/i }
  ];

  var LINKS = {
    hire: "/contact/?call=scoping#scoping-call",
    caseThemes: "/research/#consulting",
    services: "/services/",
    capstone: "/capstone/",
    credentials: "/credentials/",
    transcript: "/transcript/#transcript-records",
    research: "/research/",
    tools: "/credentials/#skills",
    experience: "/credentials/",
    notes: "/notes/",
    contact: "/contact/",
    default: "/contact/"
  };

  var LOCALES = {
    us: {
      ui: {
        launcher: "Assistant",
        launcherAria: "Open website assistant",
        panelAria: "Website Assistant",
        title: "Website Assistant",
        subtitle: "Verified facts from this website",
        closeAria: "Close assistant",
        greeting: "Hello! I'm the assistant for Erastus Nyoike's website. Ask me about his services, six credentials, research, capstone, tools, or view only transcript.",
        placeholder: "Ask about services, credentials, research…",
        inputAria: "Ask a question",
        send: "Send",
        thinking: "Thinking…",
        error: "Unable to reach the AI assistant right now. Please try again shortly.",
        errorLink: "Go to Contact"
      },
      chips: {
        services: "What services do you offer?",
        credentials: "Six credentials",
        caseThemes: "Case themes & tools",
        capstone: "Capstone summary",
        hire: "How to hire"
      },
      kb: {
        hire: {
          text:
            "How to engage Erastus (remote first from Juja Town, Kenya, EAT / UTC+3):\n" +
            "1. 20 min scoping call (or pick a fixed scope starter option): clarify the decision question, available data, and deliverables.\n" +
            "2. Fixed price proposal: agree scope, timeline, and fee (retainers and collaborations also available).\n" +
            "3. Delivery & handover training: executed across Discover → Model → Validate → Deliver.\n\n" +
            "Fixed scope starters (/services/#starter-options): Data Quality & Statistical Audit (5 to 7 days), Model Review & Validation Brief (1 to 2 weeks), and Rapid Scoping & Dashboard Prototype (1 to 2 weeks). Typical response time: within 24 hours (Mon to Sat).",
          linkLabel: "Request a 20 Min Call"
        },
        caseThemes: {
          text:
            "Six anonymized independent consulting case themes (#consulting):\n" +
            "1. Bank Churn Binary Classification (R, Python: logistic regression, ROC/PR)\n" +
            "2. Internal Audit Compliance Analytics: Procurement Cards (Excel, SQL)\n" +
            "3. Capital Budgeting, Financial Data Integrity & Investor Reporting (Excel, DCF)\n" +
            "4. Biostatistics & Clinical Outcomes Analysis (R, SPSS, SAS)\n" +
            "5. Survey, Validity & Reliability Analytics (SPSS, R)\n" +
            "6. Applied Regression, Forecasting & BI Dashboards (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "Core tools: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata, and Minitab.",
          linkLabel: "View Case Themes & Tools"
        },
        services: {
          text:
            "Erastus offers nine advisory service lines:\n" +
            "1. Quantitative Research & Financial Modeling\n" +
            "2. Portfolio Optimization, Derivatives & Hedging\n" +
            "3. Risk Management & Actuarial Consulting\n" +
            "4. Macro Financial & Market Structure Research\n" +
            "5. Machine Learning, Econometrics & AI Solutions\n" +
            "6. Data Engineering, Databases & API Pipelines\n" +
            "7. Data Analytics & Business Intelligence\n" +
            "8. Statistical & Survey Consulting\n" +
            "9. Financial Governance, Accounting, Tax & Training",
          linkLabel: "Explore Services"
        },
        capstone: {
          text:
            "MScFE 690 Capstone: \"Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)\" (Group 17850, Nov 2026, graded 100%).\n" +
            "Methods: 3 state Gaussian HMM + MS-GARCH(1,1) with Student-t innovations, strict causal filtering, walk forward OOS (Oct 2024 to Sep 2026), and 1,000 path 22 day Monte Carlo stress testing.\n" +
            "Reported volatility proxy simulation metrics (not live trading performance): 98.2% daily persistence, 18.53% timing attribution (81.47% volatility harvesting), -2.1% MaxDD, 10.9% CAGR, 22 day 99% VaR -20.04%, ES -23.50%, seed sensitivity 19.68 to 32.67.",
          linkLabel: "Read Capstone (View Only)"
        },
        credentials: {
          text:
            "Verified credentials across six core areas:\n" +
            "• MSc in Financial Engineering, WorldQuant University (15 Dec 2026, 92% average, 39 credits, DEAC accredited; includes nested Foundations of Financial Engineering certificate, 12 Feb 2025, 8 credits, 94%).\n" +
            "• BSc in Actuarial Science, Kisii University (19 Dec 2014, Second Class Honours Upper Division).\n" +
            "• Applied Data Science Lab, WorldQuant University (Sep 2024, 8 ML projects graded ≥90%).\n" +
            "• CSIA Part One (now CIFA), KASNEB (Jun 2012, all prescribed papers passed).\n" +
            "• Excel for Data & Analytics, Chegg Skills for Students (Sep 2024).\n" +
            "• Data Analytics & Visualization Simulation, Accenture North America / Forage (Jul 2024).\n\n" +
            "All Credly verification badges and competency breakdowns are on /credentials/.",
          linkLabel: "View Credentials"
        },
        transcript: {
          text:
            "The course by course transcript is published view only online on /transcript/:\n" +
            "• Kisii University (BSc Actuarial Science): 42 recorded courses (Year 1 avg 74.14%, Year 2 66.86% cum 70.50%, Year 3 66.29% cum 69.10%; Year 4 confirmed by degree award).\n" +
            "• WorldQuant University (MScFE): 10 courses, 39 credits, 92% cumulative average (FFE 94%, Capstone 100%).\n" +
            "• KASNEB CSIA Part One (CIFA): 6 prescribed papers (SA11 to SA23) completed.\n\n" +
            "Official copies for employer or academic verification are provided on request via /contact/.",
          linkLabel: "Open Transcript"
        },
        research: {
          text:
            "The Research page presents two clearly separated bodies of work:\n" +
            "• 8 WQU Applied Data Science Lab projects (each graded ≥90%): India volatility (GARCH + REST API), Nairobi air quality (ARMA + MongoDB), Buenos Aires apartments, Nepal earthquake damage + bias audit, Poland bankruptcy ML, US customer segmentation (K-Means/PCA + Plotly Dash), WQU enrollment A/B test, and Mexico housing (21,000 records).\n" +
            "• 6 anonymized independent consulting case themes (#consulting) plus an Applied Tools & Methods summary.",
          linkLabel: "Explore Research"
        },
        tools: {
          text:
            "Verified tools & methods:\n" +
            "• Programming & Data: Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, REST APIs, ETL pipelines.\n" +
            "• Stats Suites & BI: Power BI, Tableau, Microsoft Excel (modeling & PivotTables), SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• Core Methods: Econometrics, stochastic modeling, derivatives & hedging, VaR/Expected Shortfall, multiple/logistic regression, GLM, ANOVA, chi square, resampling & bootstrap, Bayesian inference, validity/reliability, and survey design.",
          linkLabel: "View Full Skill Taxonomy"
        },
        experience: {
          text:
            "Professional experience:\n" +
            "• Independent Data & Statistical Analytics Consultant (Mar 2017 to present, remote first).\n" +
            "• Contract Sales Staff, Commercial Bank of Africa (Aug 2016 to Feb 2017).\n" +
            "• Mathematics & Business Studies Teacher, Kiiri Secondary School (Sep 2014 to Dec 2015).\n" +
            "• Actuarial Intern, Amica Sacco Ltd (May to Jul 2014).\n" +
            "• Treasurer, A.I.C. Kandara Christian Education Dept (2020 to 2023).",
          linkLabel: "View Full Timeline"
        },
        notes: {
          text:
            "Technical Notes (/notes/) covers three concise practitioner briefs derived from quantitative modeling:\n" +
            "1. Why static short volatility strategies break across market regimes.\n" +
            "2. Avoiding look ahead bias and label switching in regime switching models.\n" +
            "3. Reporting tail risk beyond Sharpe using VaR, Expected Shortfall, and Monte Carlo stress testing.",
          linkLabel: "Read Technical Notes"
        },
        contact: {
          text:
            "Erastus is based in Juja Town, Kenya (EAT, UTC+3) and works remote first worldwide. Use the color coded Email, WhatsApp, LinkedIn, GitHub, and Credly buttons or the inquiry form on /contact/. Typical response time is within 24 hours (Mon to Sat).\n\n" +
            "Privacy: postal address, national ID, student/admission numbers, and referee contacts are omitted from the public site. Official documents and references are shared on request.",
          linkLabel: "Go to Contact"
        },
        greeting: {
          text: "Hello! I'm the website assistant for Erastus Nyoike, MScFE. Ask about his six credentials, nine advisory services, research & anonymized consulting case themes, MScFE 690 capstone, tools & methods, view only transcripts, or how to get in touch."
        },
        default: {
          text: "I can answer questions strictly from verified facts on this site: including Erastus's six credentials, nine advisory services, 8 WQU Lab projects & 6 anonymized consulting case themes, MScFE 690 capstone, tools & methods, transcripts, and contact process. For anything specific to your brief, please reach out via /contact/.",
          linkLabel: "Ask Directly on Contact"
        }
      }
    },
    fr: {
      ui: {
        launcher: "Assistant",
        launcherAria: "Ouvrir l'assistant du site",
        panelAria: "Assistant du site",
        title: "Assistant du site",
        subtitle: "Informations vérifiées de ce site",
        closeAria: "Fermer l'assistant",
        greeting: "Bonjour ! Je suis l'assistant du site d'Erastus Nyoike. Posez des questions sur ses services, ses six diplômes et certificats, ses recherches, son mémoire MScFE 690, ses outils ou son relevé de notes en consultation seule.",
        placeholder: "Questions sur les services, diplômes, recherches…",
        inputAria: "Poser une question",
        send: "Envoyer",
        thinking: "Réflexion…",
        error: "Impossible de joindre l'assistant IA pour le moment. Veuillez réessayer.",
        errorLink: "Aller au contact"
      },
      chips: {
        services: "Quels services proposez-vous ?",
        credentials: "Six qualifications",
        caseThemes: "Thèmes de cas et outils",
        capstone: "Résumé du mémoire",
        hire: "Comment collaborer"
      },
      kb: {
        hire: {
          text:
            "Comment collaborer avec Erastus (à distance depuis Juja Town, Kenya, EAT / UTC+3) :\n" +
            "1. Appel de cadrage de 20 min (ou formule de démarrage à prix fixe) : préciser la question, les données disponibles et les livrables.\n" +
            "2. Proposition à prix fixe : accord sur le périmètre, le calendrier et les honoraires (forfaits et collaborations possibles).\n" +
            "3. Livraison et formation de transfert : méthode Découvrir → Modéliser → Valider → Livrer.\n\n" +
            "Formules de démarrage (/services/#starter-options) : Audit de qualité des données et statistiques (5 à 7 jours), Revue et validation de modèle (1 à 2 semaines), Prototype de tableau de bord (1 à 2 semaines). Réponse habituelle : sous 24 heures (lun à sam).",
          linkLabel: "Demander un appel de 20 min"
        },
        caseThemes: {
          text:
            "Six thèmes anonymisés de conseil indépendant (#consulting) :\n" +
            "1. Classification binaire du risque de départ bancaire (R, Python : régression logistique, ROC/PR)\n" +
            "2. Analyse de conformité d'audit interne : cartes d'achat (Excel, SQL)\n" +
            "3. Budgétisation d'investissement, intégrité financière et reporting investisseurs (Excel, DCF)\n" +
            "4. Biostatistique et analyse des résultats cliniques (R, SPSS, SAS)\n" +
            "5. Enquêtes, validité et fiabilité statistique (SPSS, R)\n" +
            "6. Régression appliquée, prévisions et tableaux de bord BI (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "Outils clés : Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata et Minitab.",
          linkLabel: "Voir les thèmes et outils"
        },
        services: {
          text:
            "Erastus propose neuf domaines de conseil :\n" +
            "1. Recherche quantitative et modélisation financière\n" +
            "2. Optimisation de portefeuille, produits dérivés et couverture\n" +
            "3. Gestion des risques et conseil actuariel\n" +
            "4. Recherche macroéconomique et structure de marché\n" +
            "5. Apprentissage automatique, économétrie et solutions IA\n" +
            "6. Ingénierie des données, bases de données et pipelines API\n" +
            "7. Analyse de données et informatique décisionnelle\n" +
            "8. Conseil statistique et enquêtes\n" +
            "9. Gouvernance financière, comptabilité, fiscalité et formation",
          linkLabel: "Découvrir les services"
        },
        capstone: {
          text:
            "Mémoire MScFE 690 : « Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX) » (Groupe 17850, nov 2026, note 100 %).\n" +
            "Méthodes : HMM gaussien à 3 états + MS-GARCH(1,1) avec innovations Student-t, filtrage causal strict, test hors échantillon progressif (oct 2024 à sep 2026) et simulation Monte Carlo de 1 000 trajectoires sur 22 jours.\n" +
            "Indicateurs de simulation proxy de volatilité (et non performance réelle) : persistance quotidienne 98,2 %, attribution au timing 18,53 % (81,47 % récolte de volatilité), MaxDD -2,1 %, CAGR 10,9 %, VaR 99 % à 22 jours -20,04 %, ES -23,50 %, sensibilité graine 19,68 à 32,67.",
          linkLabel: "Lire le mémoire (consultation)"
        },
        credentials: {
          text:
            "Qualifications vérifiées dans six domaines clés :\n" +
            "• MSc en ingénierie financière, WorldQuant University (15 déc 2026, moyenne 92 %, 39 crédits, accrédité DEAC ; inclut le certificat Foundations of Financial Engineering, 12 fév 2025, 8 crédits, 94 %).\n" +
            "• BSc en sciences actuarielles, Kisii University (19 déc 2014, Second Class Honours Upper Division).\n" +
            "• Applied Data Science Lab, WorldQuant University (sep 2024, 8 projets ML notés ≥90 %).\n" +
            "• CSIA Part One (devenu CIFA), KASNEB (juin 2012, toutes les épreuves réussies).\n" +
            "• Excel for Data & Analytics, Chegg Skills for Students (sep 2024).\n" +
            "• Simulation Data Analytics & Visualization, Accenture North America / Forage (juil 2024).\n\n" +
            "Les badges Credly et compétences détaillées figurent sur /credentials/.",
          linkLabel: "Voir les qualifications"
        },
        transcript: {
          text:
            "Le relevé de notes cours par cours est publié en consultation seule sur /transcript/ :\n" +
            "• Kisii University (BSc Actuarial Science) : 42 cours enregistrés (année 1 moy 74,14 %, année 2 66,86 % cum 70,50 %, année 3 66,29 % cum 69,10 % ; année 4 confirmée par le diplôme).\n" +
            "• WorldQuant University (MScFE) : 10 cours, 39 crédits, moyenne cumulative 92 % (FFE 94 %, mémoire 100 %).\n" +
            "• KASNEB CSIA Part One (CIFA) : 6 épreuves (SA11 à SA23) validées.\n\n" +
            "Des copies officielles sont fournies sur demande via /contact/.",
          linkLabel: "Ouvrir le relevé"
        },
        research: {
          text:
            "La page Recherche présente deux ensembles distincts :\n" +
            "• 8 projets WQU Applied Data Science Lab (chacun ≥90 %) : volatilité Inde (GARCH + API REST), qualité de l'air Nairobi (ARMA + MongoDB), appartements Buenos Aires, dégâts séisme Népal + audit de biais, faillite Pologne ML, segmentation clients USA (K-Means/PCA + Plotly Dash), test A/B inscription WQU et immobilier Mexique (21 000 lignes).\n" +
            "• 6 thèmes anonymisés de conseil indépendant (#consulting) et un résumé des outils et méthodes.",
          linkLabel: "Explorer la recherche"
        },
        tools: {
          text:
            "Outils et méthodes vérifiés :\n" +
            "• Programmation et données : Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, CLI Linux, API REST, pipelines ETL.\n" +
            "• Statistiques et BI : Power BI, Tableau, Microsoft Excel, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• Méthodes clés : économétrie, modélisation stochastique, dérivés et couverture, VaR/Expected Shortfall, régression multiple et logistique, GLM, ANOVA, chi carré, bootstrap, inférence bayésienne, validité et fiabilité.",
          linkLabel: "Voir la liste des compétences"
        },
        experience: {
          text:
            "Expérience professionnelle :\n" +
            "• Consultant indépendant en analyse de données et statistiques (mars 2017 à aujourd'hui, à distance).\n" +
            "• Agent commercial contractuel, Commercial Bank of Africa (août 2016 à fév 2017).\n" +
            "• Enseignant de mathématiques et commerce, Kiiri Secondary School (sep 2014 à déc 2015).\n" +
            "• Stagiaire actuariat, Amica Sacco Ltd (mai à juil 2014).\n" +
            "• Trésorier, A.I.C. Kandara Christian Education Dept (2020 à 2023).",
          linkLabel: "Voir le parcours complet"
        },
        notes: {
          text:
            "Les notes techniques (/notes/) proposent trois fiches synthétiques :\n" +
            "1. Pourquoi les stratégies statiques courtes en volatilité échouent entre régimes de marché.\n" +
            "2. Éviter le biais d'anticipation et l'inversion de labels dans les modèles à changement de régime.\n" +
            "3. Mesurer le risque extrême au delà du ratio de Sharpe via VaR, Expected Shortfall et Monte Carlo.",
          linkLabel: "Lire les notes techniques"
        },
        contact: {
          text:
            "Erastus est basé à Juja Town, Kenya (EAT, UTC+3) et travaille à distance dans le monde entier. Utilisez les boutons e-mail, WhatsApp, LinkedIn, GitHub et Credly ou le formulaire sur /contact/. Réponse habituelle sous 24 heures (lun à sam).\n\n" +
            "Confidentialité : l'adresse postale, la pièce d'identité, les numéros d'étudiant et les coordonnées des référents ne sont pas publiés.",
          linkLabel: "Aller au contact"
        },
        greeting: {
          text: "Bonjour ! Je suis l'assistant du site d'Erastus Nyoike, MScFE. Interrogez moi sur ses six qualifications, neuf services, recherches et cas anonymisés, mémoire MScFE 690, outils, relevé de notes ou contact."
        },
        default: {
          text: "Je réponds uniquement à partir des faits vérifiés sur ce site : six qualifications, neuf services, 8 projets WQU Lab, 6 thèmes anonymisés, mémoire MScFE 690, outils, relevé de notes et contact. Pour un besoin précis, écrivez via /contact/.",
          linkLabel: "Écrire via Contact"
        }
      }
    },
    es: {
      ui: {
        launcher: "Asistente",
        launcherAria: "Abrir asistente del sitio",
        panelAria: "Asistente del sitio",
        title: "Asistente del sitio",
        subtitle: "Datos verificados de este sitio",
        closeAria: "Cerrar asistente",
        greeting: "¡Hola! Soy el asistente del sitio web de Erastus Nyoike. Pregúntame sobre sus servicios, seis credenciales, investigación, proyecto final, herramientas o expediente académico.",
        placeholder: "Pregunta sobre servicios, credenciales, investigación…",
        inputAria: "Hacer una pregunta",
        send: "Enviar",
        thinking: "Pensando…",
        error: "No se pudo conectar con el asistente de IA en este momento. Inténtalo de nuevo pronto.",
        errorLink: "Ir a Contacto"
      },
      chips: {
        services: "¿Qué servicios ofreces?",
        credentials: "Seis credenciales",
        caseThemes: "Temas de caso y herramientas",
        capstone: "Resumen del proyecto final",
        hire: "Cómo contratar"
      },
      kb: {
        hire: {
          text:
            "Cómo contratar a Erastus (trabajo remoto desde Juja Town, Kenia, EAT / UTC+3):\n" +
            "1. Llamada de alcance de 20 min (o paquete inicial de precio fijo): definir la pregunta, datos disponibles y entregables.\n" +
            "2. Propuesta de precio fijo: acordar alcance, plazo y honorarios (también retainers y colaboraciones).\n" +
            "3. Entrega y capacitación: ejecución en Descubrir → Modelar → Validar → Entregar.\n\n" +
            "Opciones iniciales (/services/#starter-options): Auditoría de calidad de datos y estadística (5 a 7 días), Revisión y validación de modelos (1 a 2 semanas) y Prototipo de tablero (1 a 2 semanas). Respuesta típica: en 24 horas (lun a sáb).",
          linkLabel: "Solicitar llamada de 20 min"
        },
        caseThemes: {
          text:
            "Seis temas anonimizados de consultoría independiente (#consulting):\n" +
            "1. Clasificación binaria de abandono bancario (R, Python: regresión logística, ROC/PR)\n" +
            "2. Auditoría interna de cumplimiento: tarjetas de compras (Excel, SQL)\n" +
            "3. Presupuesto de capital, integridad financiera e informes para inversores (Excel, DCF)\n" +
            "4. Bioestadística y análisis clínico (R, SPSS, SAS)\n" +
            "5. Encuestas, validez y fiabilidad (SPSS, R)\n" +
            "6. Regresión aplicada, pronósticos y tableros BI (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "Herramientas clave: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata y Minitab.",
          linkLabel: "Ver temas y herramientas"
        },
        services: {
          text:
            "Erastus ofrece nueve líneas de consultoría:\n" +
            "1. Investigación cuantitativa y modelado financiero\n" +
            "2. Optimización de carteras, derivados y cobertura\n" +
            "3. Gestión de riesgos y consultoría actuarial\n" +
            "4. Investigación macro financiera y estructura de mercado\n" +
            "5. Aprendizaje automático, econometría y soluciones de IA\n" +
            "6. Ingeniería de datos, bases de datos y APIs\n" +
            "7. Análisis de datos e inteligencia de negocios\n" +
            "8. Consultoría estadística y de encuestas\n" +
            "9. Gobernanza financiera, contabilidad, impuestos y formación",
          linkLabel: "Explorar servicios"
        },
        capstone: {
          text:
            "Proyecto final MScFE 690: «Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)» (Grupo 17850, nov 2026, calificación 100%).\n" +
            "Métodos: HMM gaussiano de 3 estados + MS-GARCH(1,1) con innovaciones Student-t, filtrado causal estricto, validación progresiva fuera de muestra (oct 2024 a sep 2026) y estrés Monte Carlo de 1,000 rutas a 22 días.\n" +
            "Métricas de simulación proxy de volatilidad (no rendimiento real): persistencia diaria 98.2%, atribución de timing 18.53% (81.47% cosecha de volatilidad), MaxDD -2.1%, CAGR 10.9%, VaR 99% a 22 días -20.04%, ES -23.50%, sensibilidad 19.68 a 32.67.",
          linkLabel: "Leer proyecto (solo lectura)"
        },
        credentials: {
          text:
            "Credenciales verificadas en seis áreas principales:\n" +
            "• MSc en Ingeniería Financiera, WorldQuant University (15 dic 2026, promedio 92%, 39 créditos, acreditado por DEAC; incluye certificado Foundations of Financial Engineering, 12 feb 2025, 8 créditos, 94%).\n" +
            "• BSc en Ciencias Actuariales, Kisii University (19 dic 2014, Second Class Honours Upper Division).\n" +
            "• Applied Data Science Lab, WorldQuant University (sep 2024, 8 proyectos ML ≥90%).\n" +
            "• CSIA Part One (ahora CIFA), KASNEB (jun 2012, todos los exámenes aprobados).\n" +
            "• Excel for Data & Analytics, Chegg Skills for Students (sep 2024).\n" +
            "• Simulación Data Analytics & Visualization, Accenture North America / Forage (jul 2024).\n\n" +
            "Las insignias Credly están en /credentials/.",
          linkLabel: "Ver credenciales"
        },
        transcript: {
          text:
            "El expediente curso por curso se publica en solo lectura en /transcript/:\n" +
            "• Kisii University (BSc Actuarial Science): 42 cursos (Año 1 prom 74.14%, Año 2 66.86% acum 70.50%, Año 3 66.29% acum 69.10%; Año 4 confirmado por título).\n" +
            "• WorldQuant University (MScFE): 10 cursos, 39 créditos, promedio 92% (FFE 94%, proyecto final 100%).\n" +
            "• KASNEB CSIA Part One (CIFA): 6 exámenes (SA11 a SA23) completados.\n\n" +
            "Copias oficiales disponibles a solicitud en /contact/.",
          linkLabel: "Abrir expediente"
        },
        research: {
          text:
            "La página de Investigación separa dos grupos de trabajo:\n" +
            "• 8 proyectos WQU Applied Data Science Lab (cada uno ≥90%): volatilidad India, calidad del aire Nairobi, apartamentos Buenos Aires, daños terremoto Nepal, quiebras Polonia ML, segmentación USA (K-Means/PCA + Plotly Dash), prueba A/B WQU y vivienda México (21,000 registros).\n" +
            "• 6 temas anonimizados de consultoría independiente (#consulting) y resumen de herramientas.",
          linkLabel: "Explorar investigación"
        },
        tools: {
          text:
            "Herramientas y métodos verificados:\n" +
            "• Programación y datos: Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, APIs REST, ETL.\n" +
            "• Estadística y BI: Power BI, Tableau, Microsoft Excel, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• Métodos: econometría, modelado estocástico, derivados, VaR/Expected Shortfall, regresión múltiple y logística, GLM, ANOVA, chi cuadrado, bootstrap, inferencia bayesiana, validez y fiabilidad.",
          linkLabel: "Ver taxonomía de habilidades"
        },
        experience: {
          text:
            "Experiencia profesional:\n" +
            "• Consultor independiente de datos y estadística (mar 2017 a presente, remoto).\n" +
            "• Personal de ventas por contrato, Commercial Bank of Africa (ago 2016 a feb 2017).\n" +
            "• Profesor de matemáticas y negocios, Kiiri Secondary School (sep 2014 a dic 2015).\n" +
            "• Pasante actuarial, Amica Sacco Ltd (may a jul 2014).\n" +
            "• Tesorero, A.I.C. Kandara Christian Education Dept (2020 a 2023).",
          linkLabel: "Ver trayectoria completa"
        },
        notes: {
          text:
            "Notas técnicas (/notes/) incluye tres guías prácticas:\n" +
            "1. Por qué las estrategias estáticas cortas de volatilidad fallan entre regímenes.\n" +
            "2. Cómo evitar el sesgo de anticipación y el cambio de etiquetas en modelos de régimen.\n" +
            "3. Informar el riesgo extremo más allá de Sharpe con VaR, Expected Shortfall y Monte Carlo.",
          linkLabel: "Leer notas técnicas"
        },
        contact: {
          text:
            "Erastus reside en Juja Town, Kenia (EAT, UTC+3) y trabaja de forma remota globalmente. Usa los botones de correo, WhatsApp, LinkedIn, GitHub y Credly o el formulario en /contact/. Respuesta habitual en 24 horas (lun a sáb).\n\n" +
            "Privacidad: dirección postal, documento nacional, números de estudiante y referencias no se publican.",
          linkLabel: "Ir a Contacto"
        },
        greeting: {
          text: "¡Hola! Soy el asistente del sitio de Erastus Nyoike, MScFE. Pregúntame sobre sus seis credenciales, nueve servicios, investigación, proyecto final MScFE 690, herramientas, expediente o contacto."
        },
        default: {
          text: "Respondo únicamente con hechos verificados de este sitio: seis credenciales, nueve servicios, 8 proyectos WQU Lab, 6 temas anonimizados, proyecto MScFE 690, herramientas, expediente y contacto. Para consultas específicas, usa /contact/.",
          linkLabel: "Preguntar en Contacto"
        }
      }
    },
    de: {
      ui: {
        launcher: "Assistent",
        launcherAria: "Website Assistent öffnen",
        panelAria: "Website Assistent",
        title: "Website Assistent",
        subtitle: "Verifizierte Fakten dieser Website",
        closeAria: "Assistent schließen",
        greeting: "Hallo! Ich bin der Assistent für die Website von Erastus Nyoike. Fragen Sie mich nach seinen Leistungen, sechs Abschlüssen und Zertifikaten, Forschung, Abschlussprojekt, Tools oder dem Studiennachweis.",
        placeholder: "Fragen zu Leistungen, Qualifikationen, Forschung…",
        inputAria: "Eine Frage stellen",
        send: "Senden",
        thinking: "Denke nach…",
        error: "Der KI Assistent ist derzeit nicht erreichbar. Bitte versuchen Sie es gleich erneut.",
        errorLink: "Zum Kontakt"
      },
      chips: {
        services: "Welche Leistungen bieten Sie an?",
        credentials: "Sechs Qualifikationen",
        caseThemes: "Fallthemen & Tools",
        capstone: "Abschlussprojekt",
        hire: "Zusammenarbeit"
      },
      kb: {
        hire: {
          text:
            "Zusammenarbeit mit Erastus (remote aus Juja Town, Kenia, EAT / UTC+3):\n" +
            "1. 20 Minuten Kennenlerngespräch (oder festes Einstiegspaket): Fragestellung, Datenlage und Ergebnisse klären.\n" +
            "2. Festpreisangebot: Umfang, Zeitplan und Honorar vereinbaren (auch Retainer und Kooperationen).\n" +
            "3. Umsetzung und Übergabe: Entdecken → Modellieren → Validieren → Liefern.\n\n" +
            "Einstiegspakete (/services/#starter-options): Datenqualitäts und Statistikaudit (5 bis 7 Tage), Modellprüfung und Validierungsbericht (1 bis 2 Wochen), Dashboard Prototyp (1 bis 2 Wochen). Übliche Antwortzeit: innerhalb von 24 Stunden (Mo bis Sa).",
          linkLabel: "20 Min Gespräch anfragen"
        },
        caseThemes: {
          text:
            "Sechs anonymisierte Beratungsthemen (#consulting):\n" +
            "1. Binäre Klassifikation von Bankkundenabwanderung (R, Python: logistische Regression, ROC/PR)\n" +
            "2. Interne Revisionsanalyse: Beschaffungskarten (Excel, SQL)\n" +
            "3. Investitionsrechnung, Finanzdatenprüfung & Investorenberichte (Excel, DCF)\n" +
            "4. Biostatistik & klinische Auswertungen (R, SPSS, SAS)\n" +
            "5. Umfragen, Validität & Reliabilität (SPSS, R)\n" +
            "6. Regression, Prognosen & BI Dashboards (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "Kernwerkzeuge: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata und Minitab.",
          linkLabel: "Fallthemen & Tools ansehen"
        },
        services: {
          text:
            "Erastus bietet neun Beratungsbereiche:\n" +
            "1. Quantitative Forschung & Finanzmodellierung\n" +
            "2. Portfoliooptimierung, Derivate & Absicherung\n" +
            "3. Risikomanagement & Aktuarberatung\n" +
            "4. Makrofinanzielle & Marktstrukturforschung\n" +
            "5. Maschinelles Lernen, Ökonometrie & KI Lösungen\n" +
            "6. Data Engineering, Datenbanken & API Pipelines\n" +
            "7. Datenanalyse & Business Intelligence\n" +
            "8. Statistik & Umfrageberatung\n" +
            "9. Finanzgovernance, Buchhaltung, Steuern & Training",
          linkLabel: "Leistungen entdecken"
        },
        capstone: {
          text:
            "MScFE 690 Abschlussarbeit: „Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)“ (Gruppe 17850, Nov 2026, Note 100%).\n" +
            "Methoden: 3 Zustands Gauß HMM + MS-GARCH(1,1) mit Student-t Verteilung, strikt kausale Filterung, Walk Forward OOS (Okt 2024 bis Sep 2026) und 1.000 Pfade 22 Tage Monte Carlo Stresstest.\n" +
            "Simulationskennzahlen auf Volatilitätsproxy Basis (keine reale Handelsperformance): 98,2% tägliche Persistenz, 18,53% Timing Anteil (81,47% Volatilitätsernte), -2,1% MaxDD, 10,9% CAGR, 22 Tage 99% VaR -20,04%, ES -23,50%, Seed Sensitivität 19,68 bis 32,67.",
          linkLabel: "Arbeit lesen (Nur Ansicht)"
        },
        credentials: {
          text:
            "Verifizierte Qualifikationen in sechs Bereichen:\n" +
            "• MSc in Financial Engineering, WorldQuant University (15. Dez 2026, 92% Schnitt, 39 Credits, DEAC akkreditiert; inklusive Zertifikat Foundations of Financial Engineering, 12. Feb 2025, 8 Credits, 94%).\n" +
            "• BSc in Actuarial Science, Kisii University (19. Dez 2014, Second Class Honours Upper Division).\n" +
            "• Applied Data Science Lab, WorldQuant University (Sep 2024, 8 ML Projekte ≥90%).\n" +
            "• CSIA Part One (heute CIFA), KASNEB (Jun 2012, alle Prüfungen bestanden).\n" +
            "• Excel for Data & Analytics, Chegg Skills for Students (Sep 2024).\n" +
            "• Data Analytics & Visualization Simulation, Accenture North America / Forage (Jul 2024).\n\n" +
            "Alle Credly Badges finden Sie unter /credentials/.",
          linkLabel: "Qualifikationen ansehen"
        },
        transcript: {
          text:
            "Der Kursnachweis ist online nur zur Ansicht unter /transcript/ verfügbar:\n" +
            "• Kisii University (BSc Actuarial Science): 42 Kurse (Jahr 1 Ø 74,14%, Jahr 2 66,86% kum 70,50%, Jahr 3 66,29% kum 69,10%; Jahr 4 durch Abschluss bestätigt).\n" +
            "• WorldQuant University (MScFE): 10 Kurse, 39 Credits, 92% Schnitt (FFE 94%, Abschlussarbeit 100%).\n" +
            "• KASNEB CSIA Part One (CIFA): 6 Prüfungen (SA11 bis SA23) bestanden.\n\n" +
            "Offizielle Kopien auf Anfrage über /contact/.",
          linkLabel: "Notenspiegel öffnen"
        },
        research: {
          text:
            "Die Forschungsseite zeigt zwei getrennte Bereiche:\n" +
            "• 8 WQU Applied Data Science Lab Projekte (je ≥90%): Indien Volatilität, Nairobi Luftqualität, Buenos Aires Apartments, Nepal Erdbeben, Polen Insolvenz ML, US Kundensegmentierung (K-Means/PCA + Plotly Dash), WQU A/B Test und Mexiko Immobilien (21.000 Datensätze).\n" +
            "• 6 anonymisierte Beratungsthemen (#consulting) plus Tool und Methodenübersicht.",
          linkLabel: "Forschung ansehen"
        },
        tools: {
          text:
            "Verifizierte Tools & Methoden:\n" +
            "• Programmierung & Daten: Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, REST APIs, ETL.\n" +
            "• Statistik & BI: Power BI, Tableau, Microsoft Excel, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• Methoden: Ökonometrie, stochastische Modellierung, Derivate, VaR/Expected Shortfall, multiple/logistische Regression, GLM, ANOVA, Chi Quadrat, Bootstrap, Bayes Statistik, Validität/Reliabilität.",
          linkLabel: "Alle Kompetenzen ansehen"
        },
        experience: {
          text:
            "Berufserfahrung:\n" +
            "• Freiberuflicher Daten und Statistikberater (März 2017 bis heute, remote).\n" +
            "• Vertriebsmitarbeiter auf Vertragsbasis, Commercial Bank of Africa (Aug 2016 bis Feb 2017).\n" +
            "• Lehrer für Mathematik & Wirtschaft, Kiiri Secondary School (Sep 2014 bis Dez 2015).\n" +
            "• Aktuarpraktikant, Amica Sacco Ltd (Mai bis Jul 2014).\n" +
            "• Schatzmeister, A.I.C. Kandara Christian Education Dept (2020 bis 2023).",
          linkLabel: "Lebenslauf ansehen"
        },
        notes: {
          text:
            "Technische Hinweise (/notes/) bietet drei kompakte Praxisbeiträge:\n" +
            "1. Warum statische Short Volatility Strategien bei Regimewechseln scheitern.\n" +
            "2. Look Ahead Bias und Label Switching in Regime Modellen vermeiden.\n" +
            "3. Extremrisiken über Sharpe hinaus mit VaR, Expected Shortfall und Monte Carlo messen.",
          linkLabel: "Hinweise lesen"
        },
        contact: {
          text:
            "Erastus arbeitet von Juja Town, Kenia (EAT, UTC+3) weltweit remote. Nutzen Sie E-Mail, WhatsApp, LinkedIn, GitHub, Credly oder das Formular auf /contact/. Antwortzeit meist innerhalb von 24 Stunden (Mo bis Sa).\n\n" +
            "Datenschutz: Postanschrift, Ausweisdaten, Matrikelnummern und Referenzen werden nicht öffentlich angezeigt.",
          linkLabel: "Zum Kontakt"
        },
        greeting: {
          text: "Hallo! Ich bin der Website Assistent von Erastus Nyoike, MScFE. Fragen Sie nach seinen sechs Qualifikationen, neun Leistungen, Forschung, MScFE 690 Abschlussarbeit, Tools, Notenspiegel oder Kontakt."
        },
        default: {
          text: "Ich antworte ausschließlich anhand verifizierter Fakten dieser Website: sechs Qualifikationen, neun Leistungen, 8 WQU Lab Projekte, 6 anonymisierte Fallthemen, MScFE 690 Arbeit, Tools, Notenspiegel und Kontakt. Für konkrete Anfragen nutzen Sie bitte /contact/.",
          linkLabel: "Direkt über Kontakt fragen"
        }
      }
    },
    pt: {
      ui: {
        launcher: "Assistente",
        launcherAria: "Abrir assistente do site",
        panelAria: "Assistente do site",
        title: "Assistente do site",
        subtitle: "Informações verificadas deste site",
        closeAria: "Fechar assistente",
        greeting: "Olá! Sou o assistente do site de Erastus Nyoike. Pergunte sobre seus serviços, seis credenciais, pesquisas, projeto final, ferramentas ou histórico escolar.",
        placeholder: "Pergunte sobre serviços, credenciais, pesquisas…",
        inputAria: "Fazer uma pergunta",
        send: "Enviar",
        thinking: "Pensando…",
        error: "Não foi possível conectar ao assistente de IA agora. Tente novamente em breve.",
        errorLink: "Ir para Contato"
      },
      chips: {
        services: "Quais serviços você oferece?",
        credentials: "Seis credenciais",
        caseThemes: "Temas de caso e ferramentas",
        capstone: "Resumo do projeto final",
        hire: "Como contratar"
      },
      kb: {
        hire: {
          text:
            "Como contratar Erastus (remoto a partir de Juja Town, Quênia, EAT / UTC+3):\n" +
            "1. Reunião de escopo de 20 min (ou pacote inicial fixo): esclarecer pergunta, dados disponíveis e entregas.\n" +
            "2. Proposta de preço fixo: alinhar escopo, prazo e honorários (também retainers e colaborações).\n" +
            "3. Entrega e treinamento: executado em Descobrir → Modelar → Validar → Entregar.\n\n" +
            "Opções iniciais (/services/#starter-options): Auditoria de qualidade de dados e estatística (5 a 7 dias), Revisão e validação de modelos (1 a 2 semanas) e Protótipo de painel (1 a 2 semanas). Resposta típica: em até 24 horas (seg a sáb).",
          linkLabel: "Solicitar chamada de 20 min"
        },
        caseThemes: {
          text:
            "Seis temas anonimizados de consultoria independente (#consulting):\n" +
            "1. Classificação binária de churn bancário (R, Python: regressão logística, ROC/PR)\n" +
            "2. Auditoria interna de conformidade: cartões de compras (Excel, SQL)\n" +
            "3. Orçamento de capital, integridade financeira e relatórios para investidores (Excel, DCF)\n" +
            "4. Bioestatística e desfechos clínicos (R, SPSS, SAS)\n" +
            "5. Pesquisas, validade e confiabilidade (SPSS, R)\n" +
            "6. Regressão aplicada, previsão e painéis de BI (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "Ferramentas principais: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata e Minitab.",
          linkLabel: "Ver temas e ferramentas"
        },
        services: {
          text:
            "Erastus oferece nove linhas de consultoria:\n" +
            "1. Pesquisa quantitativa e modelagem financeira\n" +
            "2. Otimização de portfólio, derivativos e hedge\n" +
            "3. Gestão de riscos e consultoria atuarial\n" +
            "4. Pesquisa macro financeira e estrutura de mercado\n" +
            "5. Aprendizado de máquina, econometria e soluções de IA\n" +
            "6. Engenharia de dados, bancos de dados e APIs\n" +
            "7. Análise de dados e Business Intelligence\n" +
            "8. Consultoria estatística e de pesquisas\n" +
            "9. Governança financeira, contabilidade, impostos e treinamento",
          linkLabel: "Explorar serviços"
        },
        capstone: {
          text:
            "Projeto final MScFE 690: «Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)» (Grupo 17850, nov 2026, nota 100%).\n" +
            "Métodos: HMM gaussiano de 3 estados + MS-GARCH(1,1) com inovações Student-t, filtragem causal estrita, walk forward fora da amostra (out 2024 a set 2026) e estresse Monte Carlo de 1.000 trajetórias por 22 dias.\n" +
            "Métricas de simulação proxy de volatilidade (não desempenho real): persistência diária 98,2%, atribuição de timing 18,53% (81,47% colheita de volatilidade), MaxDD -2,1%, CAGR 10,9%, VaR 99% em 22 dias -20,04%, ES -23,50%, sensibilidade 19,68 a 32,67.",
          linkLabel: "Ler projeto (somente leitura)"
        },
        credentials: {
          text:
            "Credenciais verificadas em seis áreas:\n" +
            "• MSc em Engenharia Financeira, WorldQuant University (15 dez 2026, média 92%, 39 créditos, credenciado DEAC; inclui certificado Foundations of Financial Engineering, 12 fev 2025, 8 créditos, 94%).\n" +
            "• BSc em Ciências Atuariais, Kisii University (19 dez 2014, Second Class Honours Upper Division).\n" +
            "• Applied Data Science Lab, WorldQuant University (set 2024, 8 projetos ML ≥90%).\n" +
            "• CSIA Part One (hoje CIFA), KASNEB (jun 2012, todas as provas aprovadas).\n" +
            "• Excel for Data & Analytics, Chegg Skills for Students (set 2024).\n" +
            "• Simulação Data Analytics & Visualization, Accenture North America / Forage (jul 2024).\n\n" +
            "Todos os selos Credly estão em /credentials/.",
          linkLabel: "Ver credenciais"
        },
        transcript: {
          text:
            "O histórico disciplina por disciplina está em somente leitura em /transcript/:\n" +
            "• Kisii University (BSc Actuarial Science): 42 disciplinas (Ano 1 méd 74,14%, Ano 2 66,86% acum 70,50%, Ano 3 66,29% acum 69,10%; Ano 4 confirmado pelo diploma).\n" +
            "• WorldQuant University (MScFE): 10 disciplinas, 39 créditos, média 92% (FFE 94%, projeto final 100%).\n" +
            "• KASNEB CSIA Part One (CIFA): 6 exames (SA11 a SA23) concluídos.\n\n" +
            "Cópias oficiais mediante solicitação em /contact/.",
          linkLabel: "Abrir histórico"
        },
        research: {
          text:
            "A página Pesquisa separa dois conjuntos de trabalhos:\n" +
            "• 8 projetos WQU Applied Data Science Lab (cada um ≥90%): volatilidade Índia, ar Nairóbi, apartamentos Buenos Aires, terremoto Nepal, falências Polônia ML, segmentação EUA (K-Means/PCA + Plotly Dash), teste A/B WQU e imóveis México (21.000 registros).\n" +
            "• 6 temas anonimizados de consultoria (#consulting) e resumo de ferramentas.",
          linkLabel: "Explorar pesquisa"
        },
        tools: {
          text:
            "Ferramentas e métodos verificados:\n" +
            "• Programação e dados: Python (pandas, NumPy, hmmlearn, arch, scikit-learn, Plotly Dash), R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, APIs REST, ETL.\n" +
            "• Estatística e BI: Power BI, Tableau, Microsoft Excel, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• Métodos: econometria, modelagem estocástica, derivativos, VaR/Expected Shortfall, regressão múltipla e logística, GLM, ANOVA, qui quadrado, bootstrap, inferência bayesiana, validade e confiabilidade.",
          linkLabel: "Ver habilidades completas"
        },
        experience: {
          text:
            "Experiência profissional:\n" +
            "• Consultor independente de dados e estatística (mar 2017 até hoje, remoto).\n" +
            "• Vendedor contratado, Commercial Bank of Africa (ago 2016 a fev 2017).\n" +
            "• Professor de matemática e negócios, Kiiri Secondary School (set 2014 a dez 2015).\n" +
            "• Estagiário atuarial, Amica Sacco Ltd (mai a jul 2014).\n" +
            "• Tesoureiro, A.I.C. Kandara Christian Education Dept (2020 a 2023).",
          linkLabel: "Ver trajetória completa"
        },
        notes: {
          text:
            "Notas técnicas (/notes/) traz três sínteses práticas:\n" +
            "1. Por que estratégias estáticas vendidas em volatilidade falham entre regimes.\n" +
            "2. Evitando viés de antecipação e troca de rótulos em modelos de regime.\n" +
            "3. Medindo risco de cauda além de Sharpe com VaR, Expected Shortfall e Monte Carlo.",
          linkLabel: "Ler notas técnicas"
        },
        contact: {
          text:
            "Erastus fica em Juja Town, Quênia (EAT, UTC+3) e atua remotamente no mundo todo. Use os botões de e-mail, WhatsApp, LinkedIn, GitHub e Credly ou o formulário em /contact/. Resposta típica em até 24 horas (seg a sáb).\n\n" +
            "Privacidade: endereço postal, documentos pessoais, matrículas e referências não são publicados.",
          linkLabel: "Ir para Contato"
        },
        greeting: {
          text: "Olá! Sou o assistente do site de Erastus Nyoike, MScFE. Pergunte sobre suas seis credenciais, nove serviços, pesquisas, projeto final MScFE 690, ferramentas, histórico ou contato."
        },
        default: {
          text: "Respondo apenas com fatos verificados deste site: seis credenciais, nove serviços, 8 projetos WQU Lab, 6 temas anonimizados, projeto MScFE 690, ferramentas, histórico e contato. Para pedidos específicos, use /contact/.",
          linkLabel: "Perguntar em Contato"
        }
      }
    },
    sw: {
      ui: {
        launcher: "Msaidizi",
        launcherAria: "Fungua msaidizi wa tovuti",
        panelAria: "Msaidizi wa tovuti",
        title: "Msaidizi wa tovuti",
        subtitle: "Taarifa zilizothibitishwa kutoka tovuti hii",
        closeAria: "Funga msaidizi",
        greeting: "Habari! Mimi ni msaidizi wa tovuti ya Erastus Nyoike. Niulize kuhusu huduma zake, vyeti sita, utafiti, mradi wa mwisho, zana au rekodi ya masomo.",
        placeholder: "Uliza kuhusu huduma, vyeti, utafiti…",
        inputAria: "Uliza swali",
        send: "Tuma",
        thinking: "Nafikiri…",
        error: "Haiwezekani kufikia msaidizi wa AI kwa sasa. Tafadhali jaribu tena baadaye.",
        errorLink: "Nenda Mawasiliano"
      },
      chips: {
        services: "Unatoa huduma gani?",
        credentials: "Vyeti sita",
        caseThemes: "Mada za kesi na zana",
        capstone: "Muhtasari wa mradi",
        hire: "Jinsi ya kuajiri"
      },
      kb: {
        hire: {
          text:
            "Jinsi ya kufanya kazi na Erastus (kazi ya mbali kutoka Juja Town, Kenya, EAT / UTC+3):\n" +
            "1. Simu ya dakika 20 ya kupanga wigo (au chaguo la kuanzia la bei maalum): eleza swali, data iliyopo na matokeo.\n" +
            "2. Pendekezo la bei maalum: kubaliana wigo, muda na malipo.\n" +
            "3. Uwasilishaji na mafunzo: Gundua → Unda Mfano → Thibitisha → Wasilisha.\n\n" +
            "Chaguo za kuanzia (/services/#starter-options): Ukaguzi wa ubora wa data na takwimu (siku 5 hadi 7), Mapitio ya mfano (wiki 1 hadi 2), na Prototipu ya dashibodi (wiki 1 hadi 2). Jibu la kawaida: ndani ya saa 24 (Jumatatu hadi Jumamosi).",
          linkLabel: "Omba simu ya dakika 20"
        },
        caseThemes: {
          text:
            "Mada sita za ushauri zilizofichwa majina (#consulting):\n" +
            "1. Uainishaji wa wateja wa benki wanaoondoka (R, Python: logistic regression, ROC/PR)\n" +
            "2. Ukaguzi wa ndani wa kadi za ununuzi (Excel, SQL)\n" +
            "3. Bajeti ya mtaji, uadilifu wa data ya kifedha na ripoti (Excel, DCF)\n" +
            "4. Takwimu za afya na matokeo ya kliniki (R, SPSS, SAS)\n" +
            "5. Tafiti, uhalali na uaminifu wa takwimu (SPSS, R)\n" +
            "6. Regresheni, utabiri na dashibodi za BI (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "Zana kuu: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata na Minitab.",
          linkLabel: "Tazama mada na zana"
        },
        services: {
          text:
            "Erastus anatoa huduma tisa za ushauri:\n" +
            "1. Utafiti wa kihisabati na mifano ya kifedha\n" +
            "2. Uboreshaji wa jalada, derivatives na kinga ya hatari\n" +
            "3. Usimamizi wa hatari na ushauri wa kiaktuaria\n" +
            "4. Utafiti wa uchumi mkuu na muundo wa soko\n" +
            "5. Machine Learning, ekonometria na suluhisho za AI\n" +
            "6. Uhandisi wa data, hifadhidata na API\n" +
            "7. Uchambuzi wa data na Business Intelligence\n" +
            "8. Ushauri wa takwimu na tafiti\n" +
            "9. Utawala wa kifedha, uhasibu, kodi na mafunzo",
          linkLabel: "Gundua huduma"
        },
        capstone: {
          text:
            "Mradi wa MScFE 690: «Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)» (Kundi 17850, Nov 2026, alama 100%).\n" +
            "Mbinu: 3 state Gaussian HMM + MS-GARCH(1,1) na Student-t, uchujaji halisi wa wakati, jaribio la nje ya sampuli (Okt 2024 hadi Sep 2026) na Monte Carlo ya njia 1,000 kwa siku 22.\n" +
            "Matokeo ya jaribio la kuiga (sio biashara halisi): kudumu kwa siku 98.2%, mchango wa wakati 18.53%, MaxDD -2.1%, CAGR 10.9%, VaR 99% siku 22 -20.04%, ES -23.50%.",
          linkLabel: "Soma mradi (kutazama tu)"
        },
        credentials: {
          text:
            "Vyeti vilivyothibitishwa katika maeneo sita:\n" +
            "• MSc Financial Engineering, WorldQuant University (15 Des 2026, wastani 92%, mikopo 39, DEAC; inajumuisha Foundations of Financial Engineering, 12 Feb 2025, 94%).\n" +
            "• BSc Actuarial Science, Kisii University (19 Des 2014, Second Class Honours Upper Division).\n" +
            "• Applied Data Science Lab, WorldQuant University (Sep 2024, miradi 8 ya ML ≥90%).\n" +
            "• CSIA Part One (sasa CIFA), KASNEB (Jun 2012, mitihani yote imefaulu).\n" +
            "• Excel for Data & Analytics, Chegg Skills for Students (Sep 2024).\n" +
            "• Data Analytics & Visualization Simulation, Accenture North America / Forage (Jul 2024).\n\n" +
            "Beji zote za Credly ziko kwenye /credentials/.",
          linkLabel: "Tazama vyeti"
        },
        transcript: {
          text:
            "Rekodi ya masomo kozi kwa kozi iko kwa kutazama tu kwenye /transcript/:\n" +
            "• Kisii University (BSc Actuarial Science): kozi 42 (Mwaka 1 wastani 74.14%, Mwaka 2 66.86%, Mwaka 3 66.29%).\n" +
            "• WorldQuant University (MScFE): kozi 10, mikopo 39, wastani 92% (FFE 94%, Capstone 100%).\n" +
            "• KASNEB CSIA Part One (CIFA): mitihani 6 (SA11 hadi SA23).\n\n" +
            "Nakala rasmi zinapatikana kwa ombi kupitia /contact/.",
          linkLabel: "Fungua rekodi"
        },
        research: {
          text:
            "Ukurasa wa Utafiti una sehemu mbili:\n" +
            "• Miradi 8 ya WQU Applied Data Science Lab (kila mmoja ≥90%).\n" +
            "• Mada 6 za ushauri zilizofichwa majina (#consulting) pamoja na muhtasari wa zana na mbinu.",
          linkLabel: "Gundua utafiti"
        },
        tools: {
          text:
            "Zana na mbinu zilizothibitishwa:\n" +
            "• Programu na data: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, REST APIs, ETL.\n" +
            "• Takwimu na BI: Power BI, Tableau, Microsoft Excel, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• Mbinu: ekonometria, mifano ya kinasibu, VaR/Expected Shortfall, regresheni, GLM, ANOVA, chi square, bootstrap, Bayesian na tafiti.",
          linkLabel: "Tazama ujuzi wote"
        },
        experience: {
          text:
            "Uzoefu wa kikazi:\n" +
            "• Mshauri huru wa data na takwimu (Mac 2017 hadi sasa, kazi ya mbali).\n" +
            "• Mfanyakazi wa mauzo, Commercial Bank of Africa (Ago 2016 hadi Feb 2017).\n" +
            "• Mwalimu wa hisabati na biashara, Kiiri Secondary School (Sep 2014 hadi Des 2015).\n" +
            "• Mkufunzi wa aktuaria, Amica Sacco Ltd (Mei hadi Jul 2014).\n" +
            "• Mweka hazina, A.I.C. Kandara Christian Education Dept (2020 hadi 2023).",
          linkLabel: "Tazama historia yote"
        },
        notes: {
          text:
            "Maelezo ya kiufundi (/notes/) yana muhtasari mitatu:\n" +
            "1. Kwa nini mikakati tuli ya short volatility huporomoka kati ya hali za soko.\n" +
            "2. Kuepuka look ahead bias na label switching.\n" +
            "3. Kuripoti hatari kali kwa VaR, Expected Shortfall na Monte Carlo.",
          linkLabel: "Soma maelezo"
        },
        contact: {
          text:
            "Erastus yuko Juja Town, Kenya (EAT, UTC+3) na hufanya kazi kwa mbali duniani kote. Tumia vitufe vya barua pepe, WhatsApp, LinkedIn, GitHub, Credly au fomu kwenye /contact/. Jibu ndani ya saa 24 (Jumatatu hadi Jumamosi).",
          linkLabel: "Nenda Mawasiliano"
        },
        greeting: {
          text: "Habari! Mimi ni msaidizi wa tovuti ya Erastus Nyoike, MScFE. Niulize kuhusu vyeti sita, huduma tisa, utafiti, mradi wa MScFE 690, zana, rekodi ya masomo au mawasiliano."
        },
        default: {
          text: "Najibu kutokana na taarifa zilizothibitishwa kwenye tovuti hii pekee. Kwa maswali mahususi, tafadhali wasiliana kupitia /contact/.",
          linkLabel: "Uliza kupitia Mawasiliano"
        }
      }
    },
    ar: {
      ui: {
        launcher: "المساعد",
        launcherAria: "فتح مساعد الموقع",
        panelAria: "مساعد الموقع",
        title: "مساعد الموقع",
        subtitle: "معلومات موثقة من هذا الموقع",
        closeAria: "إغلاق المساعد",
        greeting: "مرحبًا! أنا مساعد موقع إراستوس نيوكي. اسألني عن خدماته، أو مؤهلاته الستة، أو أبحاثه، أو مشروع التخرج، أو أدواته، أو السجل الأكاديمي.",
        placeholder: "اسأل عن الخدمات والمؤهلات والأبحاث…",
        inputAria: "اطرح سؤالًا",
        send: "إرسال",
        thinking: "جارٍ التفكير…",
        error: "تعذر الوصول إلى مساعد الذكاء الاصطناعي الآن. يرجى المحاولة لاحقًا.",
        errorLink: "الانتقال إلى التواصل"
      },
      chips: {
        services: "ما الخدمات التي تقدمها؟",
        credentials: "المؤهلات الستة",
        caseThemes: "مواضيع الحالات والأدوات",
        capstone: "ملخص مشروع التخرج",
        hire: "كيفية التعاقد"
      },
      kb: {
        hire: {
          text:
            "كيفية التعاقد مع إراستوس (عن بُعد من جوجا تاون، كينيا، EAT / UTC+3):\n" +
            "1. مكالمة تعريفية مدتها 20 دقيقة (أو باقة بداية بسعر ثابت): توضيح السؤال والبيانات والمخرجات.\n" +
            "2. عرض بسعر ثابت: الاتفاق على النطاق والجدول الزمني والتكلفة.\n" +
            "3. التسليم والتدريب: وفق مراحل الاكتشاف ← النمذجة ← التحقق ← التسليم.\n\n" +
            "خيارات البداية (/services/#starter-options): تدقيق جودة البيانات والإحصاء (5 إلى 7 أيام)، مراجعة النماذج والتحقق منها (1 إلى 2 أسبوع)، نموذج لوحة مؤشرات (1 إلى 2 أسبوع). وقت الاستجابة المعتاد: خلال 24 ساعة (الإثنين إلى السبت).",
          linkLabel: "اطلب مكالمة 20 دقيقة"
        },
        caseThemes: {
          text:
            "ستة مواضيع استشارية مستقلة ومجهولة الهوية (#consulting):\n" +
            "1. التصنيف الثنائي لتسرب عملاء البنوك (R, Python: انحدار لوجستي، ROC/PR)\n" +
            "2. تحليلات الامتثال والتدقيق الداخلي لبطاقات المشتريات (Excel, SQL)\n" +
            "3. الموازنة الرأسمالية وسلامة البيانات المالية وتقارير المستثمرين (Excel, DCF)\n" +
            "4. الإحصاء الحيوي والنتائج السريرية (R, SPSS, SAS)\n" +
            "5. الاستبيانات والصدق والثبات الإحصائي (SPSS, R)\n" +
            "6. الانحدار والتنبؤ ولوحات BI (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "الأدوات الأساسية: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.",
          linkLabel: "عرض المواضيع والأدوات"
        },
        services: {
          text:
            "يقدم إراستوس تسع خدمات استشارية:\n" +
            "1. الأبحاث الكمية والنمذجة المالية\n" +
            "2. تحسين المحافظ والمشتقات والتحوط\n" +
            "3. إدارة المخاطر والاستشارات الإكتوارية\n" +
            "4. أبحاث الاقتصاد الكلي وبنية السوق\n" +
            "5. تعلم الآلة والاقتصاد القياسي وحلول الذكاء الاصطناعي\n" +
            "6. هندسة البيانات وقواعد البيانات وواجهات API\n" +
            "7. تحليل البيانات وذكاء الأعمال\n" +
            "8. الاستشارات الإحصائية والاستبيانات\n" +
            "9. الحوكمة المالية والمحاسبة والضرائب والتدريب",
          linkLabel: "استكشاف الخدمات"
        },
        capstone: {
          text:
            "مشروع التخرج MScFE 690: نظام تداول خيارات تكيفي لمؤشر NASDAQ-100 (NDX) (المجموعة 17850، نوفمبر 2026، الدرجة 100%).\n" +
            "المنهجية: نموذج HMM غاوسي ثلاثي الحالات مع MS-GARCH(1,1) وابتكارات Student-t، ترشيح سببي صارم، اختبار تدريجي خارج العينة (أكتوبر 2024 إلى سبتمبر 2026)، واختبار ضغط مونت كارلو بـ 1,000 مسار لمدة 22 يومًا.\n" +
            "نتائج محاكاة بحثية وليست أداءً فعليًا للتداول: ثبات يومي 98.2%، أثر التوقيت 18.53%، أقصى تراجع -2.1%، نمو سنوي مركب 10.9%، VaR عند 99% لمدة 22 يومًا -20.04%، وES -23.50%.",
          linkLabel: "قراءة المشروع (للعرض فقط)"
        },
        credentials: {
          text:
            "المؤهلات الموثقة في ستة مجالات:\n" +
            "• ماجستير الهندسة المالية، WorldQuant University (15 ديسمبر 2026، معدل 92%، 39 ساعة معتمدة، معتمدة من DEAC؛ تشمل شهادة Foundations of Financial Engineering بمعدل 94%).\n" +
            "• بكالوريوس العلوم الإكتوارية، Kisii University (19 ديسمبر 2014، Second Class Honours Upper Division).\n" +
            "• مختبر علوم البيانات التطبيقية، WorldQuant University (سبتمبر 2024، 8 مشاريع ≥90%).\n" +
            "• CSIA Part One (حاليًا CIFA)، KASNEB (يونيو 2012).\n" +
            "• Excel for Data & Analytics، Chegg Skills for Students (سبتمبر 2024).\n" +
            "• محاكاة تحليل البيانات وتصويرها، Accenture North America / Forage (يوليو 2024).",
          linkLabel: "عرض المؤهلات"
        },
        transcript: {
          text:
            "السجل الأكاديمي منشور للعرض فقط على /transcript/:\n" +
            "• Kisii University: 42 مساقًا (السنة الأولى 74.14%، الثانية 66.86%، الثالثة 66.29%).\n" +
            "• WorldQuant University (MScFE): 10 مساقات، 39 ساعة، معدل 92% (FFE 94%، التخرج 100%).\n" +
            "• KASNEB CSIA Part One (CIFA): 6 اختبارات (SA11 إلى SA23).\n\n" +
            "تُقدم النسخ الرسمية عند الطلب عبر /contact/.",
          linkLabel: "فتح السجل الأكاديمي"
        },
        research: {
          text:
            "تفصل صفحة الأبحاث بين مجموعتين:\n" +
            "• 8 مشاريع مختبر WQU (كل منها ≥90%).\n" +
            "• 6 مواضيع استشارية مجهولة الهوية (#consulting) مع ملخص الأدوات والمنهجيات.",
          linkLabel: "استكشاف الأبحاث"
        },
        tools: {
          text:
            "الأدوات والمنهجيات الموثقة:\n" +
            "• البرمجة والبيانات: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, REST APIs, ETL.\n" +
            "• الإحصاء وذكاء الأعمال: Power BI, Tableau, Microsoft Excel, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• المنهجيات: الاقتصاد القياسي، النمذجة العشوائية، VaR/ES، الانحدار، GLM، ANOVA، مربع كاي، bootstrap، الاستدلال البايزي.",
          linkLabel: "عرض كافة المهارات"
        },
        experience: {
          text:
            "الخبرة المهنية:\n" +
            "• مستشار مستقل للبيانات والإحصاء (مارس 2017 حتى الآن، عن بُعد).\n" +
            "• موظف مبيعات متعاقد، Commercial Bank of Africa (أغسطس 2016 إلى فبراير 2017).\n" +
            "• معلم رياضيات وأعمال، Kiiri Secondary School (سبتمبر 2014 إلى ديسمبر 2015).\n" +
            "• متدرب إكتواري، Amica Sacco Ltd (مايو إلى يوليو 2014).\n" +
            "• أمين صندوق، A.I.C. Kandara Christian Education Dept (2020 إلى 2023).",
          linkLabel: "عرض المسار الكامل"
        },
        notes: {
          text:
            "تتضمن الملاحظات التقنية (/notes/) ثلاثة ملخصات عملية حول مخاطر التقلب، وتجنب التحيز الزمني في نماذج الأنظمة، وقياس مخاطر الذيل باستخدام VaR وExpected Shortfall.",
          linkLabel: "قراءة الملاحظات"
        },
        contact: {
          text:
            "يقيم إراستوس في جوجا تاون، كينيا (EAT, UTC+3) ويعمل عن بُعد عالميًا. استخدم أزرار البريد الإلكتروني وWhatsApp وLinkedIn وGitHub وCredly أو النموذج عبر /contact/. الرد خلال 24 ساعة (الإثنين إلى السبت).",
          linkLabel: "الانتقال إلى التواصل"
        },
        greeting: {
          text: "مرحبًا! أنا مساعد موقع إراستوس نيوكي، MScFE. اسألني عن مؤهلاته الستة أو خدماته التسع أو أبحاثه أو مشروع MScFE 690 أو أدواته أو سجله الأكاديمي أو التواصل."
        },
        default: {
          text: "أجيب فقط بناءً على الحقائق الموثقة في هذا الموقع. لأي استفسار محدد بمشروعك، تفضل بالتواصل عبر /contact/.",
          linkLabel: "تواصل مباشرة"
        }
      }
    },
    ru: {
      ui: {
        launcher: "Ассистент",
        launcherAria: "Открыть ассистента сайта",
        panelAria: "Ассистент сайта",
        title: "Ассистент сайта",
        subtitle: "Проверенные факты с этого сайта",
        closeAria: "Закрыть ассистента",
        greeting: "Здравствуйте! Я ассистент сайта Эрастуса Ньойке. Спросите об услугах, шести квалификациях, исследованиях, дипломном проекте MScFE 690, инструментах или выписке об успеваемости.",
        placeholder: "Спросите об услугах, квалификациях, исследованиях…",
        inputAria: "Задать вопрос",
        send: "Отправить",
        thinking: "Думаю…",
        error: "Не удалось связаться с ИИ ассистентом. Пожалуйста, попробуйте позже.",
        errorLink: "Перейти в Контакты"
      },
      chips: {
        services: "Какие услуги вы предлагаете?",
        credentials: "Шесть квалификаций",
        caseThemes: "Темы кейсов и инструменты",
        capstone: "Итоги дипломного проекта",
        hire: "Как начать работу"
      },
      kb: {
        hire: {
          text:
            "Как начать работу с Эрастусом (удаленно из Juja Town, Кения, EAT / UTC+3):\n" +
            "1. 20 минутный созвон (или стартовый пакет с фиксированной ценой): уточнение задачи, данных и результатов.\n" +
            "2. Фиксированное предложение: согласование объема, сроков и стоимости.\n" +
            "3. Выполнение и передача: Анализ → Моделирование → Проверка → Сдача.\n\n" +
            "Стартовые опции (/services/#starter-options): Аудит качества данных и статистики (от 5 до 7 дней), Проверка и валидация модели (от 1 до 2 недель), Прототип дашборда (от 1 до 2 недель). Ответ обычно в течение 24 часов (с пн по сб).",
          linkLabel: "Запросить созвон 20 мин"
        },
        caseThemes: {
          text:
            "Шесть обезличенных тем независимого консалтинга (#consulting):\n" +
            "1. Бинарная классификация оттока клиентов банка (R, Python: логистическая регрессия, ROC/PR)\n" +
            "2. Внутренний аудит корпоративных карт (Excel, SQL)\n" +
            "3. Бюджетирование капитала, целостность данных и отчеты инвесторам (Excel, DCF)\n" +
            "4. Биостатистика и клинические исходы (R, SPSS, SAS)\n" +
            "5. Опросы, валидность и надежность (SPSS, R)\n" +
            "6. Регрессия, прогнозирование и BI дашборды (R, SAS, JMP Pro, Stata, Tableau, Power BI)\n\n" +
            "Основные инструменты: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Excel, Power BI, Tableau, Plotly Dash, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.",
          linkLabel: "Смотреть кейсы и инструменты"
        },
        services: {
          text:
            "Эрастус предлагает девять направлений консалтинга:\n" +
            "1. Количественные исследования и финансовое моделирование\n" +
            "2. Оптимизация портфеля, деривативы и хеджирование\n" +
            "3. Управление рисками и актуарный консалтинг\n" +
            "4. Макрофинансовые исследования и структура рынка\n" +
            "5. Машинное обучение, эконометрика и ИИ решения\n" +
            "6. Инженерия данных, базы данных и API\n" +
            "7. Аналитика данных и Business Intelligence\n" +
            "8. Статистический консалтинг и опросы\n" +
            "9. Финансовое управление, учет, налоги и обучение",
          linkLabel: "Смотреть услуги"
        },
        capstone: {
          text:
            "Дипломный проект MScFE 690: «Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)» (Группа 17850, нояб 2026, оценка 100%).\n" +
            "Методы: гауссовская HMM с 3 состояниями + MS-GARCH(1,1) с распределением Student-t, строгая каузальная фильтрация, скользящий тест вне выборки (с окт 2024 по сент 2026), стресс тест Monte Carlo на 1 000 путей (22 дня).\n" +
            "Метрики симуляции (не реальная торговля): дневная устойчивость 98,2%, вклад тайминга 18,53%, MaxDD -2,1%, CAGR 10,9%, VaR 99% за 22 дня -20,04%, ES -23,50%.",
          linkLabel: "Читать проект (только просмотр)"
        },
        credentials: {
          text:
            "Подтвержденные квалификации по шести направлениям:\n" +
            "• MSc Financial Engineering, WorldQuant University (15 дек 2026, средний балл 92%, 39 кредитов, аккредитация DEAC; включает сертификат Foundations of Financial Engineering, 94%).\n" +
            "• BSc Actuarial Science, Kisii University (19 дек 2014, Second Class Honours Upper Division).\n" +
            "• Applied Data Science Lab, WorldQuant University (сент 2024, 8 проектов ML ≥90%).\n" +
            "• CSIA Part One (ныне CIFA), KASNEB (июнь 2012).\n" +
            "• Excel for Data & Analytics, Chegg Skills for Students (сент 2024).\n" +
            "• Data Analytics & Visualization Simulation, Accenture North America / Forage (июль 2024).",
          linkLabel: "Смотреть квалификации"
        },
        transcript: {
          text:
            "Выписка по курсам доступна только для просмотра на /transcript/:\n" +
            "• Kisii University: 42 курса (1 курс 74,14%, 2 курс 66,86%, 3 курс 66,29%).\n" +
            "• WorldQuant University (MScFE): 10 курсов, 39 кредитов, средний балл 92% (FFE 94%, Capstone 100%).\n" +
            "• KASNEB CSIA Part One (CIFA): 6 экзаменов (с SA11 по SA23).\n\n" +
            "Официальные копии предоставляются по запросу через /contact/.",
          linkLabel: "Открыть выписку"
        },
        research: {
          text:
            "На странице исследований представлены два раздела:\n" +
            "• 8 проектов WQU Applied Data Science Lab (каждый ≥90%).\n" +
            "• 6 обезличенных тем консалтинга (#consulting) и сводка инструментов.",
          linkLabel: "Открыть исследования"
        },
        tools: {
          text:
            "Подтвержденные инструменты и методы:\n" +
            "• Программирование и данные: Python, R / RStudio, SQL, MongoDB, SQLite, Microsoft Access, Linux CLI, REST API, ETL.\n" +
            "• Статистика и BI: Power BI, Tableau, Microsoft Excel, SPSS, SAS & Macros (%LET), JMP Pro, Stata, Minitab.\n" +
            "• Методы: эконометрика, стохастическое моделирование, VaR/Expected Shortfall, регрессия, GLM, ANOVA, хи квадрат, bootstrap, байесовский вывод.",
          linkLabel: "Все навыки"
        },
        experience: {
          text:
            "Опыт работы:\n" +
            "• Независимый консультант по данным и статистике (март 2017 по настоящее время, удаленно).\n" +
            "• Менеджер по продажам по контракту, Commercial Bank of Africa (с авг 2016 по фев 2017).\n" +
            "• Преподаватель математики и бизнеса, Kiiri Secondary School (с сент 2014 по дек 2015).\n" +
            "• Стажер актуарий, Amica Sacco Ltd (с мая по июль 2014).\n" +
            "• Казначей, A.I.C. Kandara Christian Education Dept (с 2020 по 2023).",
          linkLabel: "Весь опыт"
        },
        notes: {
          text:
            "Технические заметки (/notes/) содержат три кратких разбора: риски короткой волатильности при смене режимов, предотвращение утечки будущего и оценка хвостового риска через VaR, Expected Shortfall и Monte Carlo.",
          linkLabel: "Читать заметки"
        },
        contact: {
          text:
            "Эрастус работает удаленно по всему миру из Juja Town, Кения (EAT, UTC+3). Свяжитесь через кнопки Email, WhatsApp, LinkedIn, GitHub, Credly или форму на /contact/. Ответ обычно в течение 24 часов (с пн по сб).",
          linkLabel: "Перейти в Контакты"
        },
        greeting: {
          text: "Здравствуйте! Я ассистент сайта Эрастуса Ньойке, MScFE. Спросите о шести квалификациях, девяти услугах, исследованиях, проекте MScFE 690, инструментах, выписке или контактах."
        },
        default: {
          text: "Я отвечаю строго по проверенным данным этого сайта. Для обсуждения вашей задачи напишите через /contact/.",
          linkLabel: "Написать через Контакты"
        }
      }
    },
    "zh-CN": {
      ui: {
        launcher: "助手",
        launcherAria: "打开网站助手",
        panelAria: "网站助手",
        title: "网站助手",
        subtitle: "来自本网站的核实信息",
        closeAria: "关闭助手",
        greeting: "您好！我是 Erastus Nyoike 网站的助手。欢迎咨询他的服务内容、六项资质、研究项目、MScFE 690 毕业项目、工具栈或在线成绩单。",
        placeholder: "询问服务、资质、研究项目…",
        inputAria: "提出问题",
        send: "发送",
        thinking: "思考中…",
        error: "暂时无法连接 AI 助手，请稍后再试。",
        errorLink: "前往联系页面"
      },
      chips: {
        services: "提供哪些服务？",
        credentials: "六项资质",
        caseThemes: "案例主题与工具",
        capstone: "毕业项目摘要",
        hire: "如何合作"
      },
      kb: {
        hire: {
          text:
            "如何与 Erastus 合作（肯尼亚 Juja Town，EAT / UTC+3，全球远程）：\n" +
            "1. 20 分钟需求沟通（或选择固定范围入门包）：明确目标、数据与交付物。\n" +
            "2. 固定价格方案：确认范围、周期和费用（亦支持长期顾问与合作）。\n" +
            "3. 交付与培训：按“探索 → 建模 → 验证 → 交付”执行。\n\n" +
            "入门选项（/services/#starter-options）：数据质量与统计审计（5 至 7 个工作日）、模型评审与验证简报（1 至 2 周）、仪表盘原型（1 至 2 周）。通常 24 小时内回复（周一至周六）。",
          linkLabel: "预约 20 分钟沟通"
        },
        caseThemes: {
          text:
            "六个匿名独立咨询案例主题（#consulting）：\n" +
            "1. 银行客户流失二分类模型（R、Python：逻辑回归、ROC/PR）\n" +
            "2. 采购卡内部审计合规分析（Excel、SQL）\n" +
            "3. 资本预算、财务数据完整性与投资者报告（Excel、DCF）\n" +
            "4. 生物统计与临床结果分析（R、SPSS、SAS）\n" +
            "5. 问卷调查、信度与效度分析（SPSS、R）\n" +
            "6. 应用回归、预测与 BI 仪表盘（R、SAS、JMP Pro、Stata、Tableau、Power BI）\n\n" +
            "核心工具：Python、R / RStudio、SQL、MongoDB、SQLite、Microsoft Access、Excel、Power BI、Tableau、Plotly Dash、SPSS、SAS & Macros (%LET)、JMP Pro、Stata、Minitab。",
          linkLabel: "查看案例与工具"
        },
        services: {
          text:
            "Erastus 提供九大咨询服务方向：\n" +
            "1. 量化研究与金融建模\n" +
            "2. 投资组合优化、衍生品与对冲\n" +
            "3. 风险管理与精算咨询\n" +
            "4. 宏观金融与市场结构研究\n" +
            "5. 机器学习、计量经济学与 AI 方案\n" +
            "6. 数据工程、数据库与 API 管道\n" +
            "7. 数据分析与商业智能\n" +
            "8. 统计与调查研究咨询\n" +
            "9. 财务治理、会计、税务与培训",
          linkLabel: "浏览服务"
        },
        capstone: {
          text:
            "MScFE 690 毕业项目：《Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)》（第 17850 组，2026 年 11 月，成绩 100%）。\n" +
            "方法：3 状态高斯 HMM 与 MS-GARCH(1,1)（Student-t 分布）、严格因果滤波、样本外滚动回测（2024 年 10 月至 2026 年 9 月），以及 1,000 条路径的 22 日蒙特卡洛压力测试。\n" +
            "波动率代理模拟指标（非实盘交易业绩）：日度持续性 98.2%，择时归因 18.53%（81.47% 波动率收割），最大回撤 -2.1%，年化收益 10.9%，22 日 99% VaR -20.04%，ES -23.50%。",
          linkLabel: "阅读项目（仅限浏览）"
        },
        credentials: {
          text:
            "六大核心领域已核实资质：\n" +
            "• 金融工程硕士（MScFE），WorldQuant University（2026 年 12 月 15 日，均分 92%，39 学分，DEAC 认证；含金融工程基础证书，94%）。\n" +
            "• 精算科学学士，Kisii University（2014 年 12 月 19 日，二等一荣誉学位）。\n" +
            "• 应用数据科学实验室，WorldQuant University（2024 年 9 月，8 个 ML 项目 ≥90%）。\n" +
            "• CSIA Part One（现 CIFA），KASNEB（2012 年 6 月）。\n" +
            "• Excel for Data & Analytics，Chegg Skills for Students（2024 年 9 月）。\n" +
            "• 数据分析与可视化模拟，Accenture North America / Forage（2024 年 7 月）。",
          linkLabel: "查看资质"
        },
        transcript: {
          text:
            "课程成绩单在线仅限浏览（/transcript/）：\n" +
            "• Kisii University：42 门课程记录（第一年均分 74.14%，第二年 66.86%，第三年 66.29%）。\n" +
            "• WorldQuant University（MScFE）：10 门课程，39 学分，均分 92%（FFE 94%，毕业项目 100%）。\n" +
            "• KASNEB CSIA Part One（CIFA）：6 门科目（SA11 至 SA23）。\n\n" +
            "正式证明副本可通过 /contact/ 申请获取。",
          linkLabel: "打开成绩单"
        },
        research: {
          text:
            "研究页面分为两部分：\n" +
            "• 8 个 WQU 应用数据科学实验室项目（均 ≥90%）。\n" +
            "• 6 个匿名独立咨询案例主题（#consulting）以及应用工具与方法汇总。",
          linkLabel: "浏览研究"
        },
        tools: {
          text:
            "已核实工具与方法：\n" +
            "• 编程与数据：Python、R / RStudio、SQL、MongoDB、SQLite、Microsoft Access、Linux CLI、REST API、ETL。\n" +
            "• 统计与 BI：Power BI、Tableau、Microsoft Excel、SPSS、SAS & Macros (%LET)、JMP Pro、Stata、Minitab。\n" +
            "• 核心方法：计量经济学、随机建模、VaR/ES、回归分析、GLM、ANOVA、卡方检验、自助法、贝叶斯推断。",
          linkLabel: "查看完整技能"
        },
        experience: {
          text:
            "职业经历：\n" +
            "• 独立数据与统计分析顾问（2017 年 3 月至今，远程）。\n" +
            "• 合同销售人员，Commercial Bank of Africa（2016 年 8 月至 2017 年 2 月）。\n" +
            "• 数学与商业教师，Kiiri Secondary School（2014 年 9 月至 2015 年 12 月）。\n" +
            "• 精算实习生，Amica Sacco Ltd（2014 年 5 月至 7 月）。\n" +
            "• 财务主管，A.I.C. Kandara Christian Education Dept（2020 至 2023 年）。",
          linkLabel: "查看完整履历"
        },
        notes: {
          text:
            "技术笔记（/notes/）收录三篇精要文章：静态做空波动率策略为何在不同市场体制下失效、如何避免前视偏差与标签切换，以及超越夏普比率的尾部风险度量（VaR、Expected Shortfall 与蒙特卡洛）。",
          linkLabel: "阅读技术笔记"
        },
        contact: {
          text:
            "Erastus 现居肯尼亚 Juja Town（EAT, UTC+3），面向全球提供远程服务。请通过 /contact/ 的邮件、WhatsApp、LinkedIn、GitHub、Credly 按钮或表单联系，通常 24 小时内回复（周一至周六）。",
          linkLabel: "前往联系页面"
        },
        greeting: {
          text: "您好！我是 Erastus Nyoike（MScFE）网站助手。欢迎询问六项资质、九项服务、研究项目、MScFE 690 毕业项目、工具、成绩单或联系方式。"
        },
        default: {
          text: "我仅根据本网站核实的事实作答。如需讨论具体项目需求，请通过 /contact/ 联系。",
          linkLabel: "通过联系页面咨询"
        }
      }
    },
    ja: {
      ui: {
        launcher: "アシスタント",
        launcherAria: "ウェブサイトアシスタントを開く",
        panelAria: "ウェブサイトアシスタント",
        title: "ウェブサイトアシスタント",
        subtitle: "当サイトで確認済みの情報",
        closeAria: "アシスタントを閉じる",
        greeting: "こんにちは！Erastus Nyoike のウェブサイトアシスタントです。提供サービス、6つの資格、研究実績、最終課題、使用ツール、閲覧専用の成績証明書についてご質問ください。",
        placeholder: "サービス内容、資格、研究などについてご質問ください…",
        inputAria: "質問を入力",
        send: "送信",
        thinking: "回答を作成中…",
        error: "現在 AI アシスタントに接続できません。しばらくしてからもう一度お試しください。",
        errorLink: "お問い合わせページへ"
      },
      chips: {
        services: "どのようなサービスを提供していますか？",
        credentials: "6つの資格",
        caseThemes: "事例テーマとツール",
        capstone: "最終課題の概要",
        hire: "依頼方法"
      },
      kb: {
        hire: {
          text:
            "Erastus への依頼方法（ケニア Juja Town、EAT / UTC+3、世界向けリモート対応）：\n" +
            "1. 20 分間の初回ヒアリング（または固定範囲のスタータープラン）：課題、利用可能なデータ、成果物を明確化します。\n" +
            "2. 固定価格のお見積り：範囲、スケジュール、費用を合意します（継続契約や共同研究も可能です）。\n" +
            "3. 納品と引き継ぎ研修：調査 → モデリング → 検証 → 納品の順で進めます。\n\n" +
            "スタータープラン（/services/#starter-options）：データ品質および統計監査（5〜7 営業日）、モデルレビューと検証レポート（1〜2 週間）、ダッシュボード試作（1〜2 週間）。通常 24 時間以内に返信いたします（月〜土）。",
          linkLabel: "20 分の相談を申し込む"
        },
        caseThemes: {
          text:
            "匿名化された独立コンサルティングの 6 つの事例テーマ（#consulting）：\n" +
            "1. 銀行顧客の解約予測二値分類（R、Python：ロジスティック回帰、ROC/PR）\n" +
            "2. 法人購買カードの内部監査コンプライアンス分析（Excel、SQL）\n" +
            "3. 資本予算、財務データの整合性検証および投資家向けレポート（Excel、DCF）\n" +
            "4. 生物統計および臨床アウトカム分析（R、SPSS、SAS）\n" +
            "5. アンケート調査、妥当性および信頼性分析（SPSS、R）\n" +
            "6. 応用回帰分析、予測および BI ダッシュボード（R、SAS、JMP Pro、Stata、Tableau、Power BI）\n\n" +
            "主なツール：Python、R / RStudio、SQL、MongoDB、SQLite、Microsoft Access、Excel、Power BI、Tableau、Plotly Dash、SPSS、SAS & Macros (%LET)、JMP Pro、Stata、Minitab。",
          linkLabel: "事例テーマとツールを見る"
        },
        services: {
          text:
            "Erastus は 9 つのアドバイザリーサービスを提供しています：\n" +
            "1. クオンツリサーチおよび金融モデリング\n" +
            "2. ポートフォリオ最適化、デリバティブおよびヘッジ\n" +
            "3. リスク管理およびアクチュアリーコンサルティング\n" +
            "4. マクロ金融および市場構造リサーチ\n" +
            "5. 機械学習、計量経済学および AI ソリューション\n" +
            "6. データエンジニアリング、データベースおよび API パイプライン\n" +
            "7. データ分析およびビジネスインテリジェンス\n" +
            "8. 統計および調査コンサルティング\n" +
            "9. 財務ガバナンス、会計、税務および研修",
          linkLabel: "サービス一覧を見る"
        },
        capstone: {
          text:
            "MScFE 690 最終課題：「Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)」（グループ 17850、2026 年 11 月、評価 100%）。\n" +
            "手法：3 状態ガウス型 HMM と Student-t 分布を用いた MS-GARCH(1,1)、厳密な因果フィルタリング、アウトオブサンプル検証（2024 年 10 月〜2026 年 9 月）、1,000 パス 22 日間のモンテカルロストレステスト。\n" +
            "ボラティリティ代理シミュレーション指標（実運用実績ではありません）：日次持続性 98.2%、タイミング寄与 18.53%（81.47% はボラティリティ獲得）、最大ドローダウン -2.1%、CAGR 10.9%、22 日 99% VaR -20.04%、ES -23.50%、シード感度 19.68〜32.67。",
          linkLabel: "最終課題を読む（閲覧専用）"
        },
        credentials: {
          text:
            "6 つの主要分野で確認済みの資格・学歴：\n" +
            "• 金融工学修士（MScFE）、WorldQuant University（2026 年 12 月 15 日修了、平均 92%、39 単位、DEAC 認定。金融工学基礎証明書 2025 年 2 月 12 日、8 単位、94% を含む）。\n" +
            "• アクチュアリー科学学士、Kisii University（2014 年 12 月 19 日修了、Second Class Honours Upper Division）。\n" +
            "• Applied Data Science Lab、WorldQuant University（2024 年 9 月、機械学習 8 プロジェクトすべて 90% 以上）。\n" +
            "• CSIA Part One（現 CIFA）、KASNEB（2012 年 6 月、全科目合格）。\n" +
            "• Excel for Data & Analytics、Chegg Skills for Students（2024 年 9 月）。\n" +
            "• Data Analytics & Visualization Simulation、Accenture North America / Forage（2024 年 7 月）。\n\n" +
            "Credly の認証バッジは /credentials/ に掲載しています。",
          linkLabel: "資格一覧を見る"
        },
        transcript: {
          text:
            "科目別の成績証明書は /transcript/ で閲覧専用として公開しています：\n" +
            "• Kisii University（BSc Actuarial Science）：42 科目（1 年次平均 74.14%、2 年次 66.86% 累計 70.50%、3 年次 66.29% 累計 69.10%。4 年次は学位授与にて確認済み）。\n" +
            "• WorldQuant University（MScFE）：10 科目、39 単位、累計平均 92%（FFE 94%、最終課題 100%）。\n" +
            "• KASNEB CSIA Part One（CIFA）：6 科目（SA11〜SA23）修了。\n\n" +
            "公式書類の写しは /contact/ からご請求いただけます。",
          linkLabel: "成績証明書を開く"
        },
        research: {
          text:
            "研究ページでは 2 つの領域を明確に分けて紹介しています：\n" +
            "• WorldQuant University Applied Data Science Lab の 8 プロジェクト（各 90% 以上）：インドのボラティリティ、ナイロビの大気質、ブエノスアイレスの住宅、ネパール地震被害、ポーランド企業倒産 ML、米国顧客セグメンテーション（K-Means/PCA + Plotly Dash）、A/B テスト、メキシコ住宅（21,000 件）。\n" +
            "• 匿名化された独立コンサルティングの 6 つの事例テーマ（#consulting）とツール一覧。",
          linkLabel: "研究一覧を見る"
        },
        tools: {
          text:
            "確認済みのツールと手法：\n" +
            "• プログラミングとデータ：Python（pandas、NumPy、hmmlearn、arch、scikit-learn、Plotly Dash）、R / RStudio、SQL、MongoDB、SQLite、Microsoft Access、Linux CLI、REST API、ETL。\n" +
            "• 統計と BI：Power BI、Tableau、Microsoft Excel、SPSS、SAS & Macros (%LET)、JMP Pro、Stata、Minitab。\n" +
            "• 主な手法：計量経済学、確率モデリング、デリバティブとヘッジ、VaR/Expected Shortfall、重回帰・ロジスティック回帰、GLM、ANOVA、カイ二乗検定、ブートストラップ、ベイズ推定。",
          linkLabel: "スキル一覧を見る"
        },
        experience: {
          text:
            "職務経歴：\n" +
            "• 独立データ・統計分析コンサルタント（2017 年 3 月〜現在、リモート）。\n" +
            "• 契約営業担当、Commercial Bank of Africa（2016 年 8 月〜2017 年 2 月）。\n" +
            "• 数学・ビジネス科教員、Kiiri Secondary School（2014 年 9 月〜2015 年 12 月）。\n" +
            "• アクチュアリーインターン、Amica Sacco Ltd（2014 年 5 月〜7 月）。\n" +
            "• 会計担当、A.I.C. Kandara Christian Education Dept（2020 年〜2023 年）。",
          linkLabel: "経歴全体を見る"
        },
        notes: {
          text:
            "技術ノート（/notes/）では 3 つの簡潔な解説を掲載しています：静的ショートボラティリティ戦略がレジーム変化で崩れる理由、ルックアヘッドバイアスとラベルスイッチングの回避法、VaR・Expected Shortfall・モンテカルロによるテールリスク評価。",
          linkLabel: "技術ノートを読む"
        },
        contact: {
          text:
            "Erastus はケニア Juja Town（EAT, UTC+3）を拠点に世界中でリモート対応しています。/contact/ のメール、WhatsApp、LinkedIn、GitHub、Credly ボタンまたはお問い合わせフォームをご利用ください。通常 24 時間以内に返信いたします（月〜土）。",
          linkLabel: "お問い合わせへ"
        },
        greeting: {
          text: "こんにちは！Erastus Nyoike（MScFE）のウェブサイトアシスタントです。6 つの資格、9 つのサービス、研究、MScFE 690 最終課題、ツール、成績証明書、お問い合わせ方法についてお気軽にお尋ねください。"
        },
        default: {
          text: "当サイトで確認済みの情報に基づいてお答えしています。具体的なご依頼内容については /contact/ から直接お問い合わせください。",
          linkLabel: "お問い合わせから質問する"
        }
      }
    }
  };

  var UK_PAIRS = [
    ["modeling", "modelling"],
    ["modeled", "modelled"],
    ["optimization", "optimisation"],
    ["anonymized", "anonymised"],
    ["visualization", "visualisation"],
    ["enrollment", "enrolment"],
    ["color", "colour"],
    ["inquiry", "enquiry"],
    ["inquiries", "enquiries"],
    ["analyze", "analyse"],
    ["organization", "organisation"]
  ];

  function toUkText(str) {
    var out = String(str || "");
    for (var i = 0; i < UK_PAIRS.length; i++) {
      var from = UK_PAIRS[i][0];
      var to = UK_PAIRS[i][1];
      out = out.replace(new RegExp("\\b" + from + "\\b", "gi"), function (m) {
        if (m === m.toUpperCase()) return to.toUpperCase();
        if (m.charAt(0) === m.charAt(0).toUpperCase()) return to.charAt(0).toUpperCase() + to.slice(1);
        return to;
      });
    }
    return out;
  }

  function buildUkLocale() {
    var src = LOCALES.us;
    var out = { ui: {}, chips: {}, kb: {} };
    Object.keys(src.ui).forEach(function (k) { out.ui[k] = toUkText(src.ui[k]); });
    Object.keys(src.chips).forEach(function (k) { out.chips[k] = toUkText(src.chips[k]); });
    Object.keys(src.kb).forEach(function (k) {
      out.kb[k] = {
        text: toUkText(src.kb[k].text),
        linkLabel: src.kb[k].linkLabel ? toUkText(src.kb[k].linkLabel) : undefined
      };
    });
    return out;
  }

  LOCALES.uk = buildUkLocale();

  function getActiveLang() {
    var code = "us";
    try {
      code = window.EGN_LANG || localStorage.getItem("egn-lang") || "us";
    } catch (e) {}
    return LOCALES[code] ? code : "us";
  }

  function getLocale(code) {
    return LOCALES[code] || LOCALES.us;
  }

  function detectTopic(query, forcedTopic) {
    if (forcedTopic && LOCALES.us.kb[forcedTopic]) return forcedTopic;
    var q = String(query || "").trim();
    for (var i = 0; i < MATCHERS.length; i++) {
      if (MATCHERS[i].re.test(q)) return MATCHERS[i].id;
    }
    return "default";
  }

  function localAnswer(query, forcedTopic, langCode) {
    var locale = getLocale(langCode || getActiveLang());
    var topicId = detectTopic(query, forcedTopic);
    var entry = locale.kb[topicId] || locale.kb.default;
    var href = LINKS[topicId] || LINKS.default;
    return {
      topicId: topicId,
      text: entry.text,
      link: entry.linkLabel ? { href: href, label: entry.linkLabel } : null
    };
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function buildLauncherIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z");
    svg.appendChild(path);
    return svg;
  }

  var launcher = el("button", "egn-chat-launcher");
  launcher.type = "button";
  launcher.id = "egnChatLauncher";
  launcher.setAttribute("translate", "no");
  launcher.setAttribute("aria-expanded", "false");
  launcher.appendChild(buildLauncherIcon());
  var launcherText = el("span", "", "");
  launcher.appendChild(launcherText);

  var panel = el("aside", "egn-chat-panel");
  panel.id = "egnChatPanel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("translate", "no");
  panel.setAttribute("aria-hidden", "true");

  var head = el("div", "egn-chat-head");
  var headInfo = el("div", "egn-chat-head-info");
  var titleEl = el("strong", "", "");
  var subtitleEl = el("small", "", "");
  headInfo.appendChild(titleEl);
  headInfo.appendChild(subtitleEl);
  var closeBtn = el("button", "egn-chat-close", "×");
  closeBtn.type = "button";
  head.appendChild(headInfo);
  head.appendChild(closeBtn);

  var body = el("div", "egn-chat-body");
  body.id = "egnChatBody";

  var quick = el("div", "egn-chat-quick");
  var chipButtons = {};
  TOPICS.forEach(function (topic) {
    var b = el("button", "egn-chat-chip", "");
    b.type = "button";
    b.setAttribute("data-topic", topic.id);
    b.addEventListener("click", function () {
      var label = b.textContent || "";
      sendMessage(label, topic.id);
    });
    chipButtons[topic.id] = b;
    quick.appendChild(b);
  });

  var form = el("form", "egn-chat-form");
  var input = el("input", "egn-chat-input");
  input.type = "text";
  input.maxLength = 600;
  var sendBtn = el("button", "egn-chat-send", "");
  sendBtn.type = "submit";
  form.appendChild(input);
  form.appendChild(sendBtn);

  panel.appendChild(head);
  panel.appendChild(body);
  panel.appendChild(quick);
  panel.appendChild(form);

  document.body.appendChild(launcher);
  document.body.appendChild(panel);

  var busy = false;
  var greeted = false;
  var greetingNode = null;

  function appendMsg(role, text, link, meta) {
    var wrap = el("div", "egn-chat-msg " + role);
    if (meta && meta.topicId) wrap.setAttribute("data-topic", meta.topicId);
    if (meta && meta.kind) wrap.setAttribute("data-kind", meta.kind);
    var bubble = el("div", "egn-chat-bubble", text);
    wrap.appendChild(bubble);
    if (link && link.href && link.label) {
      var a = el("a", "egn-chat-link", link.label + " →");
      a.href = link.href;
      wrap.appendChild(a);
    }
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
    return wrap;
  }

  function applyLanguage(code) {
    var active = LOCALES[code] ? code : getActiveLang();
    var loc = getLocale(active);
    var ui = loc.ui;

    launcherText.textContent = ui.launcher;
    launcher.setAttribute("aria-label", ui.launcherAria);
    panel.setAttribute("aria-label", ui.panelAria);
    panel.setAttribute("dir", active === "ar" ? "rtl" : "ltr");
    titleEl.textContent = ui.title;
    subtitleEl.textContent = ui.subtitle;
    closeBtn.setAttribute("aria-label", ui.closeAria);
    input.placeholder = ui.placeholder;
    input.setAttribute("aria-label", ui.inputAria);
    sendBtn.textContent = ui.send;

    TOPICS.forEach(function (topic) {
      if (chipButtons[topic.id]) {
        chipButtons[topic.id].textContent = loc.chips[topic.id] || LOCALES.us.chips[topic.id];
      }
    });

    if (greetingNode) {
      var gb = greetingNode.querySelector(".egn-chat-bubble");
      if (gb) gb.textContent = ui.greeting;
    }

    var localNodes = body.querySelectorAll('.egn-chat-msg.bot[data-kind="local"]');
    for (var i = 0; i < localNodes.length; i++) {
      var node = localNodes[i];
      var tid = node.getAttribute("data-topic");
      if (!tid || !loc.kb[tid]) continue;
      var bubble = node.querySelector(".egn-chat-bubble");
      if (bubble) bubble.textContent = loc.kb[tid].text;
      var linkEl = node.querySelector(".egn-chat-link");
      if (linkEl && loc.kb[tid].linkLabel) {
        linkEl.textContent = loc.kb[tid].linkLabel + " →";
      }
    }

    var errNodes = body.querySelectorAll('.egn-chat-msg.bot[data-kind="error"]');
    for (var j = 0; j < errNodes.length; j++) {
      var eNode = errNodes[j];
      var eb = eNode.querySelector(".egn-chat-bubble");
      if (eb) eb.textContent = ui.error;
      var elink = eNode.querySelector(".egn-chat-link");
      if (elink) elink.textContent = ui.errorLink + " →";
    }
  }

  function setOpen(open) {
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    launcher.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      var active = getActiveLang();
      applyLanguage(active);
      if (!greeted) {
        greeted = true;
        greetingNode = appendMsg("bot", getLocale(active).ui.greeting, null, { kind: "greeting" });
      }
      setTimeout(function () { input.focus(); }, 60);
    }
  }

  function sendMessage(rawText, forcedTopic) {
    var msg = String(rawText || "").trim();
    if (!msg || busy) return;
    busy = true;
    input.value = "";
    sendBtn.disabled = true;

    var activeLang = getActiveLang();
    var loc = getLocale(activeLang);

    appendMsg("user", msg);
    var pending = appendMsg("bot", loc.ui.thinking, null, { kind: "pending" });

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "chat", message: msg, language: activeLang })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { status: res.status, ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        if (pending.parentNode) pending.parentNode.removeChild(pending);
        var answer = result.data && typeof result.data.answer === "string" ? result.data.answer.trim() : "";
        if (result.ok && answer) {
          appendMsg("bot", answer, null, { kind: "live" });
          return;
        }
        if (result.status === 503) {
          var fb = localAnswer(msg, forcedTopic, getActiveLang());
          appendMsg("bot", fb.text, fb.link, { kind: "local", topicId: fb.topicId });
          return;
        }
        var currentLoc = getLocale(getActiveLang());
        appendMsg("bot", currentLoc.ui.error, { href: "/contact/", label: currentLoc.ui.errorLink }, { kind: "error" });
      })
      .catch(function () {
        if (pending.parentNode) pending.parentNode.removeChild(pending);
        var fb = localAnswer(msg, forcedTopic, getActiveLang());
        appendMsg("bot", fb.text, fb.link, { kind: "local", topicId: fb.topicId });
      })
      .then(function () {
        busy = false;
        sendBtn.disabled = false;
        input.focus();
      });
  }

  document.addEventListener("egn:langchange", function (event) {
    var code = event && event.detail && event.detail.code ? event.detail.code : getActiveLang();
    applyLanguage(code);
  });

  launcher.addEventListener("click", function () {
    setOpen(!panel.classList.contains("open"));
  });

  closeBtn.addEventListener("click", function () {
    setOpen(false);
    launcher.focus();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    sendMessage(input.value, null);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) {
      setOpen(false);
      launcher.focus();
    }
  });

  applyLanguage(getActiveLang());
})();
