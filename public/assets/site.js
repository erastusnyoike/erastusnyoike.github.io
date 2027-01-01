/* Shared navigation, page interactions, transcript tools, project filters, and contact prefill. */
(function () {
  function qs(s, root) { return (root || document).querySelector(s); }
  function qsa(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }

  var UI_TOASTS = {
    us: {
      viewOnlyContext: "This record is view only online. Request official copies via Contact.",
      viewOnlySavePrint: "This record is view only and cannot be saved or printed.",
      langSet: function (label) { return "Language set to " + label + "."; },
      translating: function (label) { return "Translating page to " + label + "…"; },
      translateBlocked: "Automatic translation was blocked by browser extensions or network. Try your browser's built in Translate menu.",
      translateLoadErr: "Automatic translation could not load (check ad blockers or use your browser's Translate menu).",
      close: "Close"
    },
    uk: {
      viewOnlyContext: "This record is view only online. Request official copies via Contact.",
      viewOnlySavePrint: "This record is view only and cannot be saved or printed.",
      langSet: function (label) { return "Language set to " + label + "."; },
      translating: function (label) { return "Translating page to " + label + "…"; },
      translateBlocked: "Automatic translation was blocked by browser extensions or network. Try your browser's built in Translate menu.",
      translateLoadErr: "Automatic translation could not load (check ad blockers or use your browser's Translate menu).",
      close: "Close"
    },
    fr: {
      viewOnlyContext: "Ce document est consultable en ligne uniquement. Demandez des copies officielles via Contact.",
      viewOnlySavePrint: "Ce document est en consultation seule et ne peut être ni enregistré ni imprimé.",
      langSet: function (label) { return "Langue définie sur " + label + "."; },
      translating: function (label) { return "Traduction de la page vers " + label + "…"; },
      translateBlocked: "La traduction automatique a été bloquée par une extension ou le réseau. Utilisez le menu Traduire du navigateur.",
      translateLoadErr: "Impossible de charger la traduction automatique (vérifiez votre bloqueur de publicités ou le menu Traduire du navigateur).",
      close: "Fermer"
    },
    es: {
      viewOnlyContext: "Este registro es de solo lectura en línea. Solicita copias oficiales en Contacto.",
      viewOnlySavePrint: "Este registro es de solo lectura y no se puede guardar ni imprimir.",
      langSet: function (label) { return "Idioma establecido en " + label + "."; },
      translating: function (label) { return "Traduciendo la página a " + label + "…"; },
      translateBlocked: "La traducción automática fue bloqueada por extensiones o la red. Prueba el menú Traducir de tu navegador.",
      translateLoadErr: "No se pudo cargar la traducción automática (revisa los bloqueadores o usa el menú Traducir del navegador).",
      close: "Cerrar"
    },
    de: {
      viewOnlyContext: "Dieser Nachweis ist online nur zur Ansicht verfügbar. Offizielle Kopien erhalten Sie über Kontakt.",
      viewOnlySavePrint: "Dieser Nachweis ist nur zur Ansicht und kann nicht gespeichert oder gedruckt werden.",
      langSet: function (label) { return "Sprache auf " + label + " eingestellt."; },
      translating: function (label) { return "Seite wird in " + label + " übersetzt…"; },
      translateBlocked: "Die automatische Übersetzung wurde durch Erweiterungen oder das Netzwerk blockiert. Nutzen Sie die Übersetzungsfunktion Ihres Browsers.",
      translateLoadErr: "Die automatische Übersetzung konnte nicht geladen werden (prüfen Sie Werbeblocker oder die Übersetzungsfunktion des Browsers).",
      close: "Schließen"
    },
    pt: {
      viewOnlyContext: "Este registro está disponível apenas para leitura online. Solicite cópias oficiais em Contato.",
      viewOnlySavePrint: "Este registro é apenas para leitura e não pode ser salvo ou impresso.",
      langSet: function (label) { return "Idioma definido para " + label + "."; },
      translating: function (label) { return "Traduzindo a página para " + label + "…"; },
      translateBlocked: "A tradução automática foi bloqueada por extensões ou pela rede. Use o menu Traduzir do navegador.",
      translateLoadErr: "Não foi possível carregar a tradução automática (verifique bloqueadores ou use o menu Traduzir do navegador).",
      close: "Fechar"
    },
    sw: {
      viewOnlyContext: "Rekodi hii ni ya kutazama tu mtandaoni. Omba nakala rasmi kupitia Mawasiliano.",
      viewOnlySavePrint: "Rekodi hii ni ya kutazama tu na haiwezi kuhifadhiwa au kuchapishwa.",
      langSet: function (label) { return "Lugha imewekwa kuwa " + label + "."; },
      translating: function (label) { return "Inatafsiri ukurasa kwenda " + label + "…"; },
      translateBlocked: "Tafsiri ya kiotomatiki imezuiwa na viendelezi au mtandao. Tumia chaguo la kutafsiri la kivinjari chako.",
      translateLoadErr: "Tafsiri ya kiotomatiki haikuweza kupakia (angalia vizuia matangazo au tumia menyu ya kivinjari).",
      close: "Funga"
    },
    ar: {
      viewOnlyContext: "هذا السجل للعرض فقط عبر الإنترنت. اطلب النسخ الرسمية عبر صفحة التواصل.",
      viewOnlySavePrint: "هذا السجل للعرض فقط ولا يمكن حفظه أو طباعته.",
      langSet: function (label) { return "تم تعيين اللغة إلى " + label + "."; },
      translating: function (label) { return "جارٍ ترجمة الصفحة إلى " + label + "…"; },
      translateBlocked: "تم حظر الترجمة التلقائية بواسطة إضافات المتصفح أو الشبكة. جرّب ميزة الترجمة المدمجة في المتصفح.",
      translateLoadErr: "تعذر تحميل الترجمة التلقائية (تحقق من مانع الإعلانات أو استخدم ميزة الترجمة في المتصفح).",
      close: "إغلاق"
    },
    ru: {
      viewOnlyContext: "Эта запись доступна онлайн только для просмотра. Официальные копии можно запросить через Контакты.",
      viewOnlySavePrint: "Эта запись предназначена только для просмотра, ее нельзя сохранить или распечатать.",
      langSet: function (label) { return "Выбран язык: " + label + "."; },
      translating: function (label) { return "Перевод страницы на " + label + "…"; },
      translateBlocked: "Автоматический перевод заблокирован расширениями или сетью. Попробуйте встроенный переводчик браузера.",
      translateLoadErr: "Не удалось загрузить автоматический перевод (проверьте блокировщики рекламы или переводчик браузера).",
      close: "Закрыть"
    },
    "zh-CN": {
      viewOnlyContext: "此记录在线仅限浏览，如需正式副本请通过联系页面申请。",
      viewOnlySavePrint: "此记录仅限浏览，无法保存或打印。",
      langSet: function (label) { return "语言已切换为 " + label + "。"; },
      translating: function (label) { return "正在将页面翻译为 " + label + "…"; },
      translateBlocked: "自动翻译被浏览器扩展或网络拦截，请尝试使用浏览器自带的翻译功能。",
      translateLoadErr: "无法加载自动翻译（请检查广告拦截器或使用浏览器自带的翻译功能）。",
      close: "关闭"
    },
    ja: {
      viewOnlyContext: "この記録はオンライン閲覧専用です。公式な写しはお問い合わせページからご請求ください。",
      viewOnlySavePrint: "この記録は閲覧専用のため、保存や印刷はできません。",
      langSet: function (label) { return "言語を " + label + " に設定しました。"; },
      translating: function (label) { return "ページを " + label + " に翻訳中…"; },
      translateBlocked: "自動翻訳がブラウザ拡張機能またはネットワークでブロックされました。ブラウザ内蔵の翻訳機能をお試しください。",
      translateLoadErr: "自動翻訳を読み込めませんでした（広告ブロッカーをご確認いただくか、ブラウザの翻訳機能をご利用ください）。",
      close: "閉じる"
    }
  };

  function getActiveUiLang() {
    var code = "us";
    try { code = window.EGN_LANG || localStorage.getItem("egn-lang") || "us"; } catch (e) {}
    return UI_TOASTS[code] ? code : "us";
  }

  function getUiToasts(code) {
    return UI_TOASTS[code] || UI_TOASTS[getActiveUiLang()] || UI_TOASTS.us;
  }

  var OPTION_I18N = {
    engagement: {
      "20 Min Scoping Call": {
        us: "20 Min Scoping Call",
        uk: "20 Min Scoping Call",
        fr: "Appel de cadrage de 20 min",
        es: "Llamada de alcance de 20 min",
        de: "20 Min Kennenlerngespräch",
        pt: "Chamada de escopo de 20 min",
        sw: "Simu ya dakika 20 ya kupanga wigo",
        ar: "مكالمة تعريفية لمدة 20 دقيقة",
        ru: "Вводный созвон на 20 мин",
        "zh-CN": "20 分钟需求沟通",
        ja: "20 分間の初回ヒアリング"
      },
      "Data Quality & Statistical Audit": {
        us: "Data Quality & Statistical Audit",
        uk: "Data Quality & Statistical Audit",
        fr: "Audit de qualité des données et statistiques",
        es: "Auditoría de calidad de datos y estadística",
        de: "Datenqualitäts und Statistikaudit",
        pt: "Auditoria de qualidade de dados e estatística",
        sw: "Ukaguzi wa ubora wa data na takwimu",
        ar: "تدقيق جودة البيانات والإحصاء",
        ru: "Аудит качества данных и статистики",
        "zh-CN": "数据质量与统计审计",
        ja: "データ品質および統計監査"
      },
      "Model Review & Validation Brief": {
        us: "Model Review & Validation Brief",
        uk: "Model Review & Validation Brief",
        fr: "Revue et validation de modèle",
        es: "Revisión y validación de modelos",
        de: "Modellprüfung und Validierungsbericht",
        pt: "Revisão e validação de modelos",
        sw: "Mapitio na uthibitishaji wa mfano",
        ar: "مراجعة النماذج والتحقق منها",
        ru: "Проверка и валидация модели",
        "zh-CN": "模型评审与验证简报",
        ja: "モデルレビューと検証レポート"
      },
      "Rapid Scoping & Dashboard Prototype": {
        us: "Rapid Scoping & Dashboard Prototype",
        uk: "Rapid Scoping & Dashboard Prototype",
        fr: "Cadrage rapide et prototype de tableau de bord",
        es: "Alcance rápido y prototipo de tablero",
        de: "Schnellabklärung und Dashboard Prototyp",
        pt: "Escopo rápido e protótipo de painel",
        sw: "Upangaji wa haraka na prototipu ya dashibodi",
        ar: "تحديد نطاق سريع ونموذج لوحة مؤشرات",
        ru: "Быстрый скоупинг и прототип дашборда",
        "zh-CN": "快速评估与仪表盘原型",
        ja: "迅速な要件定義とダッシュボード試作"
      },
      "Ongoing Retainer / Research Collaboration": {
        us: "Ongoing Retainer / Research Collaboration",
        uk: "Ongoing Retainer / Research Collaboration",
        fr: "Forfait continu / Collaboration de recherche",
        es: "Retainer continuo / Colaboración de investigación",
        de: "Laufende Begleitung / Forschungskooperation",
        pt: "Contrato contínuo / Colaboração de pesquisa",
        sw: "Mkataba endelevu / Ushirikiano wa utafiti",
        ar: "تعاقد مستمر / تعاون بحثي",
        ru: "Постоянное сопровождение / Совместные исследования",
        "zh-CN": "长期顾问 / 研究合作",
        ja: "継続契約 / 共同研究"
      }
    },
    service: {
      "Quantitative Research & Financial Modeling": {
        us: "Quantitative Research & Financial Modeling",
        uk: "Quantitative Research & Financial Modelling",
        fr: "Recherche quantitative et modélisation financière",
        es: "Investigación cuantitativa y modelado financiero",
        de: "Quantitative Forschung und Finanzmodellierung",
        pt: "Pesquisa quantitativa e modelagem financeira",
        sw: "Utafiti wa kihisabati na mifano ya kifedha",
        ar: "الأبحاث الكمية والنمذجة المالية",
        ru: "Количественные исследования и финансовое моделирование",
        "zh-CN": "量化研究与金融建模",
        ja: "クオンツリサーチおよび金融モデリング"
      },
      "Portfolio Optimization, Derivatives & Hedging": {
        us: "Portfolio Optimization, Derivatives & Hedging",
        uk: "Portfolio Optimisation, Derivatives & Hedging",
        fr: "Optimisation de portefeuille, dérivés et couverture",
        es: "Optimización de carteras, derivados y cobertura",
        de: "Portfoliooptimierung, Derivate und Absicherung",
        pt: "Otimização de portfólio, derivativos e hedge",
        sw: "Uboreshaji wa jalada, derivatives na kinga ya hatari",
        ar: "تحسين المحافظ والمشتقات والتحوط",
        ru: "Оптимизация портфеля, деривативы и хеджирование",
        "zh-CN": "投资组合优化、衍生品与对冲",
        ja: "ポートフォリオ最適化、デリバティブおよびヘッジ"
      },
      "Risk Management & Actuarial Consulting": {
        us: "Risk Management & Actuarial Consulting",
        uk: "Risk Management & Actuarial Consulting",
        fr: "Gestion des risques et conseil actuariel",
        es: "Gestión de riesgos y consultoría actuarial",
        de: "Risikomanagement und Aktuarberatung",
        pt: "Gestão de riscos e consultoria atuarial",
        sw: "Usimamizi wa hatari na ushauri wa kiaktuaria",
        ar: "إدارة المخاطر والاستشارات الإكتوارية",
        ru: "Управление рисками и актуарный консалтинг",
        "zh-CN": "风险管理与精算咨询",
        ja: "リスク管理およびアクチュアリーコンサルティング"
      },
      "Macro Financial & Market Structure Research": {
        us: "Macro Financial & Market Structure Research",
        uk: "Macro Financial & Market Structure Research",
        fr: "Recherche macro financière et structure de marché",
        es: "Investigación macro financiera y estructura de mercado",
        de: "Makrofinanzielle und Marktstrukturforschung",
        pt: "Pesquisa macro financeira e estrutura de mercado",
        sw: "Utafiti wa uchumi mkuu na muundo wa soko",
        ar: "أبحاث الاقتصاد الكلي وبنية السوق",
        ru: "Макрофинансовые исследования и структура рынка",
        "zh-CN": "宏观金融与市场结构研究",
        ja: "マクロ金融および市場構造リサーチ"
      },
      "Machine Learning, Econometrics & AI Solutions": {
        us: "Machine Learning, Econometrics & AI Solutions",
        uk: "Machine Learning, Econometrics & AI Solutions",
        fr: "Apprentissage automatique, économétrie et solutions IA",
        es: "Aprendizaje automático, econometría y soluciones de IA",
        de: "Maschinelles Lernen, Ökonometrie und KI Lösungen",
        pt: "Aprendizado de máquina, econometria e soluções de IA",
        sw: "Machine Learning, ekonometria na suluhisho za AI",
        ar: "تعلم الآلة والاقتصاد القياسي وحلول الذكاء الاصطناعي",
        ru: "Машинное обучение, эконометрика и ИИ решения",
        "zh-CN": "机器学习、计量经济学与 AI 方案",
        ja: "機械学習、計量経済学および AI ソリューション"
      },
      "Data Engineering, Databases & API Pipelines": {
        us: "Data Engineering, Databases & API Pipelines",
        uk: "Data Engineering, Databases & API Pipelines",
        fr: "Ingénierie des données, bases de données et pipelines API",
        es: "Ingeniería de datos, bases de datos y APIs",
        de: "Data Engineering, Datenbanken und API Pipelines",
        pt: "Engenharia de dados, bancos de dados e APIs",
        sw: "Uhandisi wa data, hifadhidata na API",
        ar: "هندسة البيانات وقواعد البيانات وواجهات API",
        ru: "Инженерия данных, базы данных и API",
        "zh-CN": "数据工程、数据库与 API 管道",
        ja: "データエンジニアリング、データベースおよび API パイプライン"
      },
      "Data Analytics & Business Intelligence": {
        us: "Data Analytics & Business Intelligence",
        uk: "Data Analytics & Business Intelligence",
        fr: "Analyse de données et informatique décisionnelle",
        es: "Análisis de datos e inteligencia de negocios",
        de: "Datenanalyse und Business Intelligence",
        pt: "Análise de dados e Business Intelligence",
        sw: "Uchambuzi wa data na Business Intelligence",
        ar: "تحليل البيانات وذكاء الأعمال",
        ru: "Аналитика данных и Business Intelligence",
        "zh-CN": "数据分析与商业智能",
        ja: "データ分析およびビジネスインテリジェンス"
      },
      "Statistical & Survey Consulting": {
        us: "Statistical & Survey Consulting",
        uk: "Statistical & Survey Consulting",
        fr: "Conseil statistique et enquêtes",
        es: "Consultoría estadística y de encuestas",
        de: "Statistik und Umfrageberatung",
        pt: "Consultoria estatística e de pesquisas",
        sw: "Ushauri wa takwimu na tafiti",
        ar: "الاستشارات الإحصائية والاستبيانات",
        ru: "Статистический консалтинг и опросы",
        "zh-CN": "统计与调查研究咨询",
        ja: "統計および調査コンサルティング"
      },
      "Financial Governance, Accounting, Tax & Training": {
        us: "Financial Governance, Accounting, Tax & Training",
        uk: "Financial Governance, Accounting, Tax & Training",
        fr: "Gouvernance financière, comptabilité, fiscalité et formation",
        es: "Gobernanza financiera, contabilidad, impuestos y formación",
        de: "Finanzgovernance, Buchhaltung, Steuern und Training",
        pt: "Governança financeira, contabilidade, impostos e treinamento",
        sw: "Utawala wa kifedha, uhasibu, kodi na mafunzo",
        ar: "الحوكمة المالية والمحاسبة والضرائب والتدريب",
        ru: "Финансовое управление, учет, налоги и обучение",
        "zh-CN": "财务治理、会计、税务与培训",
        ja: "財務ガバナンス、会計、税務および研修"
      },
      "Request References / Official Documents": {
        us: "Request References / Official Documents",
        uk: "Request References / Official Documents",
        fr: "Demander des références / Documents officiels",
        es: "Solicitar referencias / Documentos oficiales",
        de: "Referenzen / Offizielle Dokumente anfordern",
        pt: "Solicitar referências / Documentos oficiais",
        sw: "Omba marejeleo / Nyaraka rasmi",
        ar: "طلب توصيات / مستندات رسمية",
        ru: "Запрос рекомендаций / Официальных документов",
        "zh-CN": "申请推荐人信息 / 正式文件",
        ja: "推薦者情報 / 公式書類の請求"
      },
      "Other / General inquiry": {
        us: "Other / General inquiry",
        uk: "Other / General enquiry",
        fr: "Autre / Demande générale",
        es: "Otro / Consulta general",
        de: "Sonstiges / Allgemeine Anfrage",
        pt: "Outro / Consulta geral",
        sw: "Nyingine / Swali la jumla",
        ar: "أخرى / استفسار عام",
        ru: "Другое / Общий вопрос",
        "zh-CN": "其他 / 常规咨询",
        ja: "その他 / 一般的なお問い合わせ"
      },
      "General inquiry": {
        us: "General inquiry",
        uk: "General enquiry",
        fr: "Demande générale",
        es: "Consulta general",
        de: "Allgemeine Anfrage",
        pt: "Consulta geral",
        sw: "Swali la jumla",
        ar: "استفسار عام",
        ru: "Общий вопрос",
        "zh-CN": "常规咨询",
        ja: "一般的なお問い合わせ"
      }
    }
  };

  function localizeOption(kind, value) {
    if (!value) return "";
    var code = getActiveUiLang();
    var map = OPTION_I18N[kind];
    if (map && map[value] && map[value][code]) return map[value][code];
    return value;
  }
  window.EGN_LOCALIZE_OPTION = localizeOption;

  function toast(msg) {
    var t = qs("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.className = "toast";
      t.setAttribute("translate", "no");
      document.body.appendChild(t);
    }
    t.setAttribute("dir", getActiveUiLang() === "ar" ? "rtl" : "ltr");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }
  window.EGN_TOAST = toast;

  // Redirect legacy single-page hash links from "/" to their new dedicated pages
  if (location.pathname === "/" || location.pathname === "/index.html") {
    var hashMap = {
      "#transcript": "/transcript/",
      "#work": "/research/",
      "#capstone": "/capstone/",
      "#services": "/services/",
      "#process": "/services/#process",
      "#background": "/credentials/",
      "#skills": "/credentials/#skills",
      "#contact": "/contact/"
    };
    if (hashMap[location.hash]) {
      location.replace(hashMap[location.hash]);
      return;
    }
  }

  // Year in footer
  var yr = qs("#yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // Active navigation indicator (including nested sub-pages under their hub)
  var normPath = location.pathname.replace(/index\.html$/, "");
  if (!normPath.endsWith("/")) normPath += "/";
  var parentNavMap = {
    "/capstone/": "/research/",
    "/notes/": "/research/",
    "/transcript/": "/credentials/"
  };
  var activePath = parentNavMap[normPath] || normPath;
  qsa("#navLinks a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
    if (a.classList.contains("btn")) return;
    var normHref = href.split("#")[0];
    if (!normHref.endsWith("/")) normHref += "/";
    if (normHref === activePath) a.setAttribute("aria-current", "page");
  });

  // Mobile menu
  var hamb = qs("#hambBtn");
  if (hamb) {
    hamb.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
      hamb.setAttribute("aria-expanded", document.body.classList.contains("nav-open") ? "true" : "false");
    });
  }
  qsa("#navLinks a").forEach(function (a) {
    a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
  });

  // Scroll to top
  var toTop = qs("#toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 520);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Optional LinkedIn row
  var liRow = qs("#liRow");
  var liLink = qs("#liLink");
  if (liRow && liLink) {
    try {
      var u = localStorage.getItem("egn_li_url");
      if (u) {
        liLink.href = u;
        liLink.textContent = u.replace(/^https?:\/\//, "");
        liRow.style.display = "flex";
      }
    } catch (e) {}
  }

  // Transcript tabs + search (view-only, supports #kisii, #wqu, #kasneb deep links)
  var tabBtns = qsa(".ttab-btn");
  function activateTranscriptTab(key, scroll) {
    var match = null;
    tabBtns.forEach(function (x) {
      var isOn = x.getAttribute("data-ttab") === key;
      x.classList.toggle("on", isOn);
      x.setAttribute("aria-selected", isOn ? "true" : "false");
      if (isOn) match = x;
    });
    if (!match) return false;
    qsa(".ttab-panel").forEach(function (p) { p.classList.remove("on"); });
    var target = qs("#ttab-" + key);
    if (target) target.classList.add("on");
    filterTranscriptRows();
    if (scroll) {
      var sec = qs("#transcript-records");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return true;
  }
  if (tabBtns.length) {
    tabBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        activateTranscriptTab(b.getAttribute("data-ttab"), false);
      });
    });
    function applyHashTab() {
      var key = (location.hash || "").replace(/^#/, "").toLowerCase();
      if (key === "kisii" || key === "wqu" || key === "kasneb") {
        activateTranscriptTab(key, true);
      }
    }
    applyHashTab();
    window.addEventListener("hashchange", applyHashTab);
  }

  var trSearch = qs("#transcriptSearch");
  function filterTranscriptRows() {
    if (!trSearch) return;
    var q = trSearch.value.trim().toLowerCase();
    var panel = qs(".ttab-panel.on");
    if (!panel) return;
    qsa("tbody tr", panel).forEach(function (tr) {
      if (tr.classList.contains("sub") || tr.classList.contains("tot") || tr.classList.contains("note")) {
        tr.style.display = q ? "none" : "";
        return;
      }
      tr.style.display = !q || tr.textContent.toLowerCase().indexOf(q) > -1 ? "" : "none";
    });
  }
  if (trSearch) trSearch.addEventListener("input", filterTranscriptRows);

  // View-only protection for projects, credentials, and transcript pages
  if (document.body.classList.contains("view-only")) {
    document.addEventListener("dragstart", function (ev) {
      if (ev.target && ev.target.tagName === "IMG") ev.preventDefault();
    });
    document.addEventListener("contextmenu", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("img, .fig-img-wrap, .portrait-frame, .cred-profile-thumb, .tbl-wrap, .data-table-wrap")) {
        ev.preventDefault();
        toast(getUiToasts().viewOnlyContext);
      }
    });
    document.addEventListener("keydown", function (ev) {
      var mod = ev.ctrlKey || ev.metaKey;
      var k = (ev.key || "").toLowerCase();
      if (mod && (k === "s" || k === "p")) {
        ev.preventDefault();
        toast(getUiToasts().viewOnlySavePrint);
      }
    });
  }

  // Research page category filter
  var filterBtns = qsa(".filter-btn[data-filter]");
  if (filterBtns.length) {
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        filterBtns.forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        qsa("#projectGrid [data-cat]").forEach(function (card) {
          var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
          card.classList.toggle("hidden", f !== "all" && cats.indexOf(f) === -1);
        });
      });
    });
  }

  // Localized strings for contact actions, Quick WhatsApp Slot, 20 Min Call template, email chooser, and inquiry form
  var CONTACT_I18N = {
    us: {
      waCallText: "Hi Erastus, I'd like to request a 20 minute scoping call. My preferred day and timezone are: ",
      callTemplate:
        "I'd like to request a 20 minute scoping call.\n" +
        "Preferred days / time window (with timezone): \n" +
        "Preferred platform (Google Meet / Zoom / WhatsApp): \n" +
        "Brief summary of the analytical question & data: ",
      starterPrefix: "Interested in the fixed scope starter option: ",
      starterRest: ".\nBrief summary of dataset / decision question: \nTarget timeline & timezone: ",
      waBriefHeader: "Hi Erastus, I just submitted a project inquiry",
      waBriefHeaderRef: " (Ref #",
      subjectPrefix: "Project Inquiry: ",
      fromWord: " from ",
      labels: { ref: "Reference: #", name: "Name: ", email: "Email: ", engagement: "Engagement Option: ", service: "Service: " },
      generalInquiry: "General inquiry",
      modalTitleDefault: "Choose how to send your email",
      modalDescDefault: "Open a prefilled compose window in webmail or your mail app, or copy the address directly.",
      modalTitleCall: "Send your call request",
      modalTitleBrief: "Send your project brief",
      modalTitleFollowUp: "Follow up via email",
      modalDescSaved: "Your inquiry is saved. Optionally send a follow up copy through your email app.",
      modalDescReady: "Your inquiry is ready. Choose your preferred email service below to open it prefilled.",
      gmail: "Open in Gmail",
      outlook: "Open in Outlook",
      defaultMail: "Default Mail App",
      webCompose: "Web compose ↗",
      systemApp: "System app",
      clipboard: "Clipboard",
      copyAddr: "Copy Email Address",
      copyCall: "Copy Call Request",
      copyBrief: "Copy Project Brief",
      copiedAddr: "Email address copied to clipboard.",
      copiedBrief: "Project brief copied to clipboard.",
      copyFallback: "Please select Gmail or Outlook above to send.",
      subjectLabel: "Subject: ",
      followUpEmail: "Follow up via Email",
      followUpWa: "Follow up on WhatsApp",
      validationErr: "Please fill in your name, email, and project brief.",
      readyMsg: "Your project brief is ready. Choose email or WhatsApp below to send it directly.",
      submitting: "Submitting…",
      sendBtn: "Send Inquiry",
      savedToast: "Inquiry submitted successfully.",
      savedWithRef: function (id) { return "Thank you; your inquiry (#" + id + ") has been received. Replies typically arrive within 24 hours (Mon to Sat). You can also follow up below via email or WhatsApp."; },
      savedNoRef: "Thank you; your inquiry has been received. Replies typically arrive within 24 hours (Mon to Sat). You can also follow up below via email or WhatsApp.",
      submitErrSuffix: " You can send your brief directly via email or WhatsApp below.",
      fallbackDesc: "Complete the form below (no account needed). Submitting prepares your brief for quick follow up via email or WhatsApp."
    },
    uk: {
      waCallText: "Hi Erastus, I'd like to request a 20 minute scoping call. My preferred day and timezone are: ",
      callTemplate:
        "I'd like to request a 20 minute scoping call.\n" +
        "Preferred days / time window (with timezone): \n" +
        "Preferred platform (Google Meet / Zoom / WhatsApp): \n" +
        "Brief summary of the analytical question & data: ",
      starterPrefix: "Interested in the fixed scope starter option: ",
      starterRest: ".\nBrief summary of dataset / decision question: \nTarget timeline & timezone: ",
      waBriefHeader: "Hi Erastus, I just submitted a project enquiry",
      waBriefHeaderRef: " (Ref #",
      subjectPrefix: "Project Enquiry: ",
      fromWord: " from ",
      labels: { ref: "Reference: #", name: "Name: ", email: "Email: ", engagement: "Engagement Option: ", service: "Service: " },
      generalInquiry: "General enquiry",
      modalTitleDefault: "Choose how to send your email",
      modalDescDefault: "Open a prefilled compose window in webmail or your mail app, or copy the address directly.",
      modalTitleCall: "Send your call request",
      modalTitleBrief: "Send your project brief",
      modalTitleFollowUp: "Follow up via email",
      modalDescSaved: "Your enquiry is saved. Optionally send a follow up copy through your email app.",
      modalDescReady: "Your enquiry is ready. Choose your preferred email service below to open it prefilled.",
      gmail: "Open in Gmail",
      outlook: "Open in Outlook",
      defaultMail: "Default Mail App",
      webCompose: "Web compose ↗",
      systemApp: "System app",
      clipboard: "Clipboard",
      copyAddr: "Copy Email Address",
      copyCall: "Copy Call Request",
      copyBrief: "Copy Project Brief",
      copiedAddr: "Email address copied to clipboard.",
      copiedBrief: "Project brief copied to clipboard.",
      copyFallback: "Please select Gmail or Outlook above to send.",
      subjectLabel: "Subject: ",
      followUpEmail: "Follow up via Email",
      followUpWa: "Follow up on WhatsApp",
      validationErr: "Please fill in your name, email, and project brief.",
      readyMsg: "Your project brief is ready. Choose email or WhatsApp below to send it directly.",
      submitting: "Submitting…",
      sendBtn: "Send Enquiry",
      savedToast: "Enquiry submitted successfully.",
      savedWithRef: function (id) { return "Thank you; your enquiry (#" + id + ") has been received. Replies typically arrive within 24 hours (Mon to Sat). You can also follow up below via email or WhatsApp."; },
      savedNoRef: "Thank you; your enquiry has been received. Replies typically arrive within 24 hours (Mon to Sat). You can also follow up below via email or WhatsApp.",
      submitErrSuffix: " You can send your brief directly via email or WhatsApp below.",
      fallbackDesc: "Complete the form below (no account needed). Submitting prepares your brief for quick follow up via email or WhatsApp."
    },
    fr: {
      waCallText: "Bonjour Erastus, je souhaite demander un appel de cadrage de 20 minutes. Mon jour et fuseau horaire préférés sont : ",
      callTemplate:
        "Je souhaite demander un appel de cadrage de 20 minutes.\n" +
        "Jours / créneau souhaités (avec fuseau horaire) : \n" +
        "Plateforme préférée (Google Meet / Zoom / WhatsApp) : \n" +
        "Bref résumé de la question analytique et des données : ",
      starterPrefix: "Intéressé par la formule de démarrage à prix fixe : ",
      starterRest: ".\nBref résumé du jeu de données / de la question : \nCalendrier cible et fuseau horaire : ",
      waBriefHeader: "Bonjour Erastus, je viens d'envoyer une demande de projet",
      waBriefHeaderRef: " (Réf #",
      subjectPrefix: "Demande de projet : ",
      fromWord: " de ",
      labels: { ref: "Référence : #", name: "Nom : ", email: "E-mail : ", engagement: "Option : ", service: "Service : " },
      generalInquiry: "Demande générale",
      modalTitleDefault: "Choisissez comment envoyer votre e-mail",
      modalDescDefault: "Ouvrez un message prérempli dans votre messagerie web ou copiez l'adresse directement.",
      modalTitleCall: "Envoyer votre demande d'appel",
      modalTitleBrief: "Envoyer votre brief de projet",
      modalTitleFollowUp: "Suivre par e-mail",
      modalDescSaved: "Votre demande est enregistrée. Vous pouvez envoyer une copie par e-mail.",
      modalDescReady: "Votre demande est prête. Choisissez votre service de messagerie ci dessous.",
      gmail: "Ouvrir dans Gmail",
      outlook: "Ouvrir dans Outlook",
      defaultMail: "Application mail par défaut",
      webCompose: "Rédaction web ↗",
      systemApp: "Application système",
      clipboard: "Presse papiers",
      copyAddr: "Copier l'adresse e-mail",
      copyCall: "Copier la demande d'appel",
      copyBrief: "Copier le brief",
      copiedAddr: "Adresse e-mail copiée.",
      copiedBrief: "Brief de projet copié.",
      copyFallback: "Veuillez choisir Gmail ou Outlook ci dessus.",
      subjectLabel: "Objet : ",
      followUpEmail: "Suivre par e-mail",
      followUpWa: "Suivre sur WhatsApp",
      validationErr: "Veuillez indiquer votre nom, e-mail et brief de projet.",
      readyMsg: "Votre brief est prêt. Choisissez e-mail ou WhatsApp ci dessous.",
      submitting: "Envoi…",
      sendBtn: "Envoyer la demande",
      savedToast: "Demande envoyée avec succès.",
      savedWithRef: function (id) { return "Merci ; votre demande (#" + id + ") a bien été reçue. Réponse habituelle sous 24 heures (lun à sam)."; },
      savedNoRef: "Merci ; votre demande a bien été reçue. Réponse habituelle sous 24 heures (lun à sam).",
      submitErrSuffix: " Vous pouvez envoyer votre brief par e-mail ou WhatsApp ci dessous.",
      fallbackDesc: "Remplissez le formulaire ci dessous (sans compte). L'envoi prépare votre brief pour e-mail ou WhatsApp."
    },
    es: {
      waCallText: "Hola Erastus, me gustaría solicitar una llamada de alcance de 20 minutos. Mi día y zona horaria preferidos son: ",
      callTemplate:
        "Me gustaría solicitar una llamada de alcance de 20 minutos.\n" +
        "Días / horario preferido (con zona horaria): \n" +
        "Plataforma preferida (Google Meet / Zoom / WhatsApp): \n" +
        "Resumen breve de la pregunta analítica y los datos: ",
      starterPrefix: "Interesado en el paquete inicial de precio fijo: ",
      starterRest: ".\nResumen breve del conjunto de datos / pregunta: \nPlazo objetivo y zona horaria: ",
      waBriefHeader: "Hola Erastus, acabo de enviar una consulta de proyecto",
      waBriefHeaderRef: " (Ref #",
      subjectPrefix: "Consulta de proyecto: ",
      fromWord: " de ",
      labels: { ref: "Referencia: #", name: "Nombre: ", email: "Correo: ", engagement: "Opción: ", service: "Servicio: " },
      generalInquiry: "Consulta general",
      modalTitleDefault: "Elige cómo enviar tu correo",
      modalDescDefault: "Abre un mensaje preparado en tu correo web o copia la dirección directamente.",
      modalTitleCall: "Enviar solicitud de llamada",
      modalTitleBrief: "Enviar resumen del proyecto",
      modalTitleFollowUp: "Dar seguimiento por correo",
      modalDescSaved: "Tu consulta se guardó. Opcionalmente envía una copia por correo.",
      modalDescReady: "Tu consulta está lista. Elige tu servicio de correo abajo para enviarla.",
      gmail: "Abrir en Gmail",
      outlook: "Abrir en Outlook",
      defaultMail: "App de correo predeterminada",
      webCompose: "Redacción web ↗",
      systemApp: "App del sistema",
      clipboard: "Portapapeles",
      copyAddr: "Copiar correo",
      copyCall: "Copiar solicitud de llamada",
      copyBrief: "Copiar resumen",
      copiedAddr: "Correo copiado al portapapeles.",
      copiedBrief: "Resumen copiado al portapapeles.",
      copyFallback: "Selecciona Gmail u Outlook arriba para enviar.",
      subjectLabel: "Asunto: ",
      followUpEmail: "Seguir por correo",
      followUpWa: "Seguir por WhatsApp",
      validationErr: "Por favor completa tu nombre, correo y resumen del proyecto.",
      readyMsg: "Tu resumen está listo. Elige correo o WhatsApp abajo para enviarlo.",
      submitting: "Enviando…",
      sendBtn: "Enviar consulta",
      savedToast: "Consulta enviada correctamente.",
      savedWithRef: function (id) { return "Gracias; tu consulta (#" + id + ") fue recibida. Respuesta habitual en 24 horas (lun a sáb)."; },
      savedNoRef: "Gracias; tu consulta fue recibida. Respuesta habitual en 24 horas (lun a sáb).",
      submitErrSuffix: " Puedes enviar tu resumen por correo o WhatsApp abajo.",
      fallbackDesc: "Completa el formulario abajo (sin cuenta). Al enviar se prepara tu resumen para correo o WhatsApp."
    },
    de: {
      waCallText: "Hallo Erastus, ich möchte ein 20 minütiges Kennenlerngespräch anfragen. Mein bevorzugter Tag und meine Zeitzone sind: ",
      callTemplate:
        "Ich möchte ein 20 minütiges Kennenlerngespräch anfragen.\n" +
        "Bevorzugte Tage / Zeitfenster (mit Zeitzone): \n" +
        "Bevorzugte Plattform (Google Meet / Zoom / WhatsApp): \n" +
        "Kurze Zusammenfassung der Fragestellung und Daten: ",
      starterPrefix: "Interesse am festen Einstiegspaket: ",
      starterRest: ".\nKurze Beschreibung der Daten / Fragestellung: \nZielzeitplan und Zeitzone: ",
      waBriefHeader: "Hallo Erastus, ich habe gerade eine Projektanfrage gesendet",
      waBriefHeaderRef: " (Ref #",
      subjectPrefix: "Projektanfrage: ",
      fromWord: " von ",
      labels: { ref: "Referenz: #", name: "Name: ", email: "E-Mail: ", engagement: "Option: ", service: "Leistung: " },
      generalInquiry: "Allgemeine Anfrage",
      modalTitleDefault: "Versandweg für Ihre E-Mail wählen",
      modalDescDefault: "Öffnen Sie ein vorausgefülltes Fenster im Webmail oder kopieren Sie die Adresse direkt.",
      modalTitleCall: "Gesprächsanfrage senden",
      modalTitleBrief: "Projektbeschreibung senden",
      modalTitleFollowUp: "Per E-Mail nachfassen",
      modalDescSaved: "Ihre Anfrage ist gespeichert. Optional können Sie eine Kopie per E-Mail senden.",
      modalDescReady: "Ihre Anfrage ist bereit. Wählen Sie unten Ihren E-Mail Dienst.",
      gmail: "In Gmail öffnen",
      outlook: "In Outlook öffnen",
      defaultMail: "Standard Mail App",
      webCompose: "Webmail ↗",
      systemApp: "System App",
      clipboard: "Zwischenablage",
      copyAddr: "E-Mail Adresse kopieren",
      copyCall: "Gesprächsanfrage kopieren",
      copyBrief: "Projektbeschreibung kopieren",
      copiedAddr: "E-Mail Adresse kopiert.",
      copiedBrief: "Projektbeschreibung kopiert.",
      copyFallback: "Bitte wählen Sie oben Gmail oder Outlook.",
      subjectLabel: "Betreff: ",
      followUpEmail: "Per E-Mail nachfassen",
      followUpWa: "Auf WhatsApp nachfassen",
      validationErr: "Bitte geben Sie Ihren Namen, Ihre E-Mail und die Projektbeschreibung an.",
      readyMsg: "Ihre Anfrage ist bereit. Wählen Sie unten E-Mail oder WhatsApp.",
      submitting: "Wird gesendet…",
      sendBtn: "Anfrage senden",
      savedToast: "Anfrage erfolgreich gesendet.",
      savedWithRef: function (id) { return "Vielen Dank; Ihre Anfrage (#" + id + ") ist eingegangen. Antwort meist innerhalb von 24 Stunden (Mo bis Sa)."; },
      savedNoRef: "Vielen Dank; Ihre Anfrage ist eingegangen. Antwort meist innerhalb von 24 Stunden (Mo bis Sa).",
      submitErrSuffix: " Sie können Ihre Anfrage unten direkt per E-Mail oder WhatsApp senden.",
      fallbackDesc: "Füllen Sie das Formular aus (kein Konto nötig). Danach wird Ihre Anfrage für E-Mail oder WhatsApp vorbereitet."
    },
    pt: {
      waCallText: "Olá Erastus, gostaria de solicitar uma chamada de escopo de 20 minutos. Meu dia e fuso horário preferidos são: ",
      callTemplate:
        "Gostaria de solicitar uma chamada de escopo de 20 minutos.\n" +
        "Dias / horário preferido (com fuso horário): \n" +
        "Plataforma preferida (Google Meet / Zoom / WhatsApp): \n" +
        "Resumo breve da questão analítica e dos dados: ",
      starterPrefix: "Interesse na opção inicial de escopo fixo: ",
      starterRest: ".\nResumo breve do conjunto de dados / questão: \nPrazo alvo e fuso horário: ",
      waBriefHeader: "Olá Erastus, acabei de enviar uma solicitação de projeto",
      waBriefHeaderRef: " (Ref #",
      subjectPrefix: "Solicitação de projeto: ",
      fromWord: " de ",
      labels: { ref: "Referência: #", name: "Nome: ", email: "E-mail: ", engagement: "Opção: ", service: "Serviço: " },
      generalInquiry: "Consulta geral",
      modalTitleDefault: "Escolha como enviar seu e-mail",
      modalDescDefault: "Abra uma mensagem preenchida no webmail ou copie o endereço diretamente.",
      modalTitleCall: "Enviar solicitação de chamada",
      modalTitleBrief: "Enviar resumo do projeto",
      modalTitleFollowUp: "Acompanhar por e-mail",
      modalDescSaved: "Sua solicitação foi salva. Opcionalmente envie uma cópia por e-mail.",
      modalDescReady: "Sua solicitação está pronta. Escolha seu serviço de e-mail abaixo.",
      gmail: "Abrir no Gmail",
      outlook: "Abrir no Outlook",
      defaultMail: "App de e-mail padrão",
      webCompose: "Webmail ↗",
      systemApp: "App do sistema",
      clipboard: "Área de transferência",
      copyAddr: "Copiar endereço de e-mail",
      copyCall: "Copiar pedido de chamada",
      copyBrief: "Copiar resumo",
      copiedAddr: "E-mail copiado.",
      copiedBrief: "Resumo copiado.",
      copyFallback: "Selecione Gmail ou Outlook acima para enviar.",
      subjectLabel: "Assunto: ",
      followUpEmail: "Acompanhar por e-mail",
      followUpWa: "Acompanhar no WhatsApp",
      validationErr: "Preencha seu nome, e-mail e resumo do projeto.",
      readyMsg: "Seu resumo está pronto. Escolha e-mail ou WhatsApp abaixo para enviar.",
      submitting: "Enviando…",
      sendBtn: "Enviar solicitação",
      savedToast: "Solicitação enviada com sucesso.",
      savedWithRef: function (id) { return "Obrigado; sua solicitação (#" + id + ") foi recebida. Resposta típica em até 24 horas (seg a sáb)."; },
      savedNoRef: "Obrigado; sua solicitação foi recebida. Resposta típica em até 24 horas (seg a sáb).",
      submitErrSuffix: " Você pode enviar seu resumo por e-mail ou WhatsApp abaixo.",
      fallbackDesc: "Preencha o formulário abaixo (sem conta). O envio prepara seu resumo para e-mail ou WhatsApp."
    },
    sw: {
      waCallText: "Habari Erastus, ningependa kuomba simu ya dakika 20 ya kupanga wigo. Siku na saa ninazopendelea ni: ",
      callTemplate:
        "Ningependa kuomba simu ya dakika 20 ya kupanga wigo.\n" +
        "Siku / muda unaofaa (na eneo la saa): \n" +
        "Jukwaa ninalopendelea (Google Meet / Zoom / WhatsApp): \n" +
        "Muhtasari mfupi wa swali na data iliyopo: ",
      starterPrefix: "Ninavutiwa na chaguo la kuanzia la bei maalum: ",
      starterRest: ".\nMuhtasari mfupi wa data / swali: \nMuda na eneo la saa: ",
      waBriefHeader: "Habari Erastus, nimetuma ombi la mradi sasa hivi",
      waBriefHeaderRef: " (Kumb #",
      subjectPrefix: "Ombi la Mradi: ",
      fromWord: " kutoka kwa ",
      labels: { ref: "Kumbukumbu: #", name: "Jina: ", email: "Barua pepe: ", engagement: "Chaguo: ", service: "Huduma: " },
      generalInquiry: "Swali la jumla",
      modalTitleDefault: "Chagua jinsi ya kutuma barua pepe",
      modalDescDefault: "Fungua ujumbe ulioandaliwa au nakili anwani ya barua pepe moja kwa moja.",
      modalTitleCall: "Tuma ombi la simu",
      modalTitleBrief: "Tuma maelezo ya mradi",
      modalTitleFollowUp: "Fuatilia kupitia barua pepe",
      modalDescSaved: "Ombi lako limehifadhiwa. Unaweza pia kutuma nakala kwa barua pepe.",
      modalDescReady: "Ombi lako liko tayari. Chagua huduma ya barua pepe hapa chini.",
      gmail: "Fungua kwenye Gmail",
      outlook: "Fungua kwenye Outlook",
      defaultMail: "Programu ya barua pepe",
      webCompose: "Wavuti ↗",
      systemApp: "Programu",
      clipboard: "Nakili",
      copyAddr: "Nakili Barua Pepe",
      copyCall: "Nakili Ombi la Simu",
      copyBrief: "Nakili Maelezo",
      copiedAddr: "Barua pepe imenakiliwa.",
      copiedBrief: "Maelezo ya mradi yamenakiliwa.",
      copyFallback: "Tafadhali chagua Gmail au Outlook hapo juu.",
      subjectLabel: "Kichwa: ",
      followUpEmail: "Fuatilia kwa Barua Pepe",
      followUpWa: "Fuatilia kwa WhatsApp",
      validationErr: "Tafadhali jaza jina, barua pepe na maelezo ya mradi.",
      readyMsg: "Maelezo yako yako tayari. Chagua barua pepe au WhatsApp hapa chini.",
      submitting: "Inatuma…",
      sendBtn: "Tuma Ombi",
      savedToast: "Ombi limetumwa kwa mafanikio.",
      savedWithRef: function (id) { return "Asante; ombi lako (#" + id + ") limepokelewa. Jibu la kawaida ndani ya saa 24 (Jumatatu hadi Jumamosi)."; },
      savedNoRef: "Asante; ombi lako limepokelewa. Jibu la kawaida ndani ya saa 24 (Jumatatu hadi Jumamosi).",
      submitErrSuffix: " Unaweza kutuma maelezo kwa barua pepe au WhatsApp hapa chini.",
      fallbackDesc: "Jaza fomu hapa chini (hakuna akaunti). Kuwasilisha huandaa ujumbe wa barua pepe au WhatsApp."
    },
    ar: {
      waCallText: "مرحبًا إراستوس، أود طلب مكالمة تعريفية مدتها 20 دقيقة. اليوم والمنطقة الزمنية المفضلة لدي هي: ",
      callTemplate:
        "أود طلب مكالمة تعريفية مدتها 20 دقيقة.\n" +
        "الأيام / الأوقات المفضلة (مع المنطقة الزمنية): \n" +
        "المنصة المفضلة (Google Meet / Zoom / WhatsApp): \n" +
        "ملخص موجز للسؤال التحليلي والبيانات المتاحة: ",
      starterPrefix: "أهتم بخيار البداية ذي النطاق الثابت: ",
      starterRest: ".\nملخص موجز للبيانات / السؤال: \nالجدول الزمني المستهدف والمنطقة الزمنية: ",
      waBriefHeader: "مرحبًا إراستوس، لقد أرسلت للتو طلب مشروع",
      waBriefHeaderRef: " (المرجع #",
      subjectPrefix: "طلب مشروع: ",
      fromWord: " من ",
      labels: { ref: "المرجع: #", name: "الاسم: ", email: "البريد الإلكتروني: ", engagement: "الخيار: ", service: "الخدمة: " },
      generalInquiry: "استفسار عام",
      modalTitleDefault: "اختر طريقة إرسال البريد الإلكتروني",
      modalDescDefault: "افتح رسالة جاهزة عبر بريد الويب أو انسخ العنوان مباشرة.",
      modalTitleCall: "إرسال طلب المكالمة",
      modalTitleBrief: "إرسال ملخص المشروع",
      modalTitleFollowUp: "المتابعة عبر البريد الإلكتروني",
      modalDescSaved: "تم حفظ طلبك. يمكنك إرسال نسخة إضافية عبر بريدك الإلكتروني.",
      modalDescReady: "طلبك جاهز. اختر خدمة البريد الإلكتروني أدناه لإرساله.",
      gmail: "فتح في Gmail",
      outlook: "فتح في Outlook",
      defaultMail: "تطبيق البريد الافتراضي",
      webCompose: "بريد الويب ↗",
      systemApp: "تطبيق النظام",
      clipboard: "الحافظة",
      copyAddr: "نسخ عنوان البريد",
      copyCall: "نسخ طلب المكالمة",
      copyBrief: "نسخ ملخص المشروع",
      copiedAddr: "تم نسخ عنوان البريد.",
      copiedBrief: "تم نسخ ملخص المشروع.",
      copyFallback: "يرجى اختيار Gmail أو Outlook أعلاه.",
      subjectLabel: "الموضوع: ",
      followUpEmail: "المتابعة عبر البريد",
      followUpWa: "المتابعة عبر WhatsApp",
      validationErr: "يرجى إدخال الاسم والبريد الإلكتروني وملخص المشروع.",
      readyMsg: "ملخص مشروعك جاهز. اختر البريد الإلكتروني أو WhatsApp أدناه.",
      submitting: "جارٍ الإرسال…",
      sendBtn: "إرسال الطلب",
      savedToast: "تم إرسال الطلب بنجاح.",
      savedWithRef: function (id) { return "شكرًا لك؛ تم استلام طلبك (#" + id + "). يصل الرد عادة خلال 24 ساعة (الإثنين إلى السبت)."; },
      savedNoRef: "شكرًا لك؛ تم استلام طلبك. يصل الرد عادة خلال 24 ساعة (الإثنين إلى السبت).",
      submitErrSuffix: " يمكنك إرسال ملخصك مباشرة عبر البريد أو WhatsApp أدناه.",
      fallbackDesc: "املأ النموذج أدناه (دون الحاجة إلى حساب). سيجهز طلبك للإرسال عبر البريد أو WhatsApp."
    },
    ru: {
      waCallText: "Здравствуйте, Эрастус! Хотел бы запросить 20 минутный вводный созвон. Удобный день и часовой пояс: ",
      callTemplate:
        "Хотел бы запросить 20 минутный вводный созвон.\n" +
        "Предпочитаемые дни / время (с часовым поясом): \n" +
        "Предпочитаемая платформа (Google Meet / Zoom / WhatsApp): \n" +
        "Краткое описание аналитической задачи и данных: ",
      starterPrefix: "Интересует стартовый пакет с фиксированной ценой: ",
      starterRest: ".\nКраткое описание данных / задачи: \nЦелевые сроки и часовой пояс: ",
      waBriefHeader: "Здравствуйте, Эрастус! Я только что отправил заявку на проект",
      waBriefHeaderRef: " (№",
      subjectPrefix: "Заявка на проект: ",
      fromWord: " от ",
      labels: { ref: "Номер: #", name: "Имя: ", email: "Email: ", engagement: "Формат: ", service: "Услуга: " },
      generalInquiry: "Общий вопрос",
      modalTitleDefault: "Выберите способ отправки письма",
      modalDescDefault: "Откройте готовое письмо в веб почте или скопируйте адрес.",
      modalTitleCall: "Отправить запрос на созвон",
      modalTitleBrief: "Отправить описание проекта",
      modalTitleFollowUp: "Написать по Email",
      modalDescSaved: "Ваша заявка сохранена. При желании отправьте копию по Email.",
      modalDescReady: "Ваша заявка готова. Выберите почтовый сервис ниже.",
      gmail: "Открыть в Gmail",
      outlook: "Открыть в Outlook",
      defaultMail: "Почтовое приложение",
      webCompose: "Веб почта ↗",
      systemApp: "Система",
      clipboard: "Буфер",
      copyAddr: "Копировать Email",
      copyCall: "Копировать запрос на созвон",
      copyBrief: "Копировать описание",
      copiedAddr: "Адрес скопирован.",
      copiedBrief: "Описание скопировано.",
      copyFallback: "Пожалуйста, выберите Gmail или Outlook выше.",
      subjectLabel: "Тема: ",
      followUpEmail: "Написать на Email",
      followUpWa: "Написать в WhatsApp",
      validationErr: "Пожалуйста, заполните имя, Email и описание проекта.",
      readyMsg: "Описание готово. Выберите Email или WhatsApp ниже для отправки.",
      submitting: "Отправка…",
      sendBtn: "Отправить заявку",
      savedToast: "Заявка успешно отправлена.",
      savedWithRef: function (id) { return "Спасибо; ваша заявка (#" + id + ") получена. Ответ обычно в течение 24 часов (с пн по сб)."; },
      savedNoRef: "Спасибо; ваша заявка получена. Ответ обычно в течение 24 часов (с пн по сб).",
      submitErrSuffix: " Вы можете отправить заявку через Email или WhatsApp ниже.",
      fallbackDesc: "Заполните форму ниже (аккаунт не нужен). Заявка подготовится для отправки по Email или WhatsApp."
    },
    "zh-CN": {
      waCallText: "您好 Erastus，我想预约一次 20 分钟的需求沟通通话。我方便的日期和时区是：",
      callTemplate:
        "我想预约一次 20 分钟的需求沟通通话。\n" +
        "方便的日期 / 时间段（请注明时区）：\n" +
        "偏好的平台（Google Meet / Zoom / WhatsApp）：\n" +
        "分析问题与数据情况简介：",
      starterPrefix: "对固定范围入门包感兴趣：",
      starterRest: "。\n数据集 / 决策问题简介：\n目标周期与时区：",
      waBriefHeader: "您好 Erastus，我刚提交了一份项目咨询",
      waBriefHeaderRef: "（编号 #",
      subjectPrefix: "项目咨询：",
      fromWord: " 来自 ",
      labels: { ref: "编号：#", name: "姓名：", email: "邮箱：", engagement: "合作方式：", service: "服务类别：" },
      generalInquiry: "常规咨询",
      modalTitleDefault: "选择发送邮件的方式",
      modalDescDefault: "在网页邮箱或默认邮件应用中打开预填内容，或直接复制邮箱地址。",
      modalTitleCall: "发送通话预约请求",
      modalTitleBrief: "发送项目简介",
      modalTitleFollowUp: "通过邮件跟进",
      modalDescSaved: "您的咨询已保存，也可以通过邮件发送一份跟进副本。",
      modalDescReady: "您的咨询已准备好，请选择下方邮箱服务直接发送。",
      gmail: "在 Gmail 中打开",
      outlook: "在 Outlook 中打开",
      defaultMail: "默认邮件应用",
      webCompose: "网页写信 ↗",
      systemApp: "系统应用",
      clipboard: "剪贴板",
      copyAddr: "复制邮箱地址",
      copyCall: "复制通话请求",
      copyBrief: "复制项目简介",
      copiedAddr: "邮箱地址已复制。",
      copiedBrief: "项目简介已复制。",
      copyFallback: "请点击上方 Gmail 或 Outlook 发送。",
      subjectLabel: "主题：",
      followUpEmail: "通过邮件跟进",
      followUpWa: "通过 WhatsApp 跟进",
      validationErr: "请填写姓名、邮箱和项目简介。",
      readyMsg: "您的项目简介已准备好，请通过下方邮件或 WhatsApp 发送。",
      submitting: "正在提交…",
      sendBtn: "提交咨询",
      savedToast: "咨询提交成功。",
      savedWithRef: function (id) { return "感谢！已收到您的咨询（#" + id + "），通常 24 小时内回复（周一至周六）。"; },
      savedNoRef: "感谢！已收到您的咨询，通常 24 小时内回复（周一至周六）。",
      submitErrSuffix: " 您也可以通过下方邮件或 WhatsApp 直接发送。",
      fallbackDesc: "请填写下方表单（无需账号）。提交后将为您准备预填的邮件或 WhatsApp 消息。"
    },
    ja: {
      waCallText: "Erastus 様、20 分間の初回ヒアリング通話を希望します。希望の日程とタイムゾーンは以下の通りです：",
      callTemplate:
        "20 分間の初回ヒアリング通話を希望します。\n" +
        "希望日 / 時間帯（タイムゾーンを含む）：\n" +
        "希望プラットフォーム（Google Meet / Zoom / WhatsApp）：\n" +
        "課題およびデータの簡単な概要：",
      starterPrefix: "固定範囲スタータープランに関心があります：",
      starterRest: "。\nデータセット / 課題の概要：\n希望スケジュールとタイムゾーン：",
      waBriefHeader: "Erastus 様、プロジェクトのお問い合わせを送信しました",
      waBriefHeaderRef: "（受付番号 #",
      subjectPrefix: "プロジェクトのお問い合わせ：",
      fromWord: " 送信者：",
      labels: { ref: "受付番号：#", name: "お名前：", email: "メール：", engagement: "ご依頼形式：", service: "サービス：" },
      generalInquiry: "一般的なお問い合わせ",
      modalTitleDefault: "メールの送信方法を選択",
      modalDescDefault: "Web メールやメールアプリで下書きを開くか、メールアドレスをコピーできます。",
      modalTitleCall: "通話リクエストを送信",
      modalTitleBrief: "プロジェクト概要を送信",
      modalTitleFollowUp: "メールでフォローアップ",
      modalDescSaved: "お問い合わせは保存されました。必要に応じてメールでもコピーを送信できます。",
      modalDescReady: "送信の準備ができました。下のメールサービスを選んでお送りください。",
      gmail: "Gmail で開く",
      outlook: "Outlook で開く",
      defaultMail: "標準メールアプリ",
      webCompose: "Web 作成 ↗",
      systemApp: "システムアプリ",
      clipboard: "クリップボード",
      copyAddr: "メールアドレスをコピー",
      copyCall: "通話リクエストをコピー",
      copyBrief: "概要をコピー",
      copiedAddr: "メールアドレスをコピーしました。",
      copiedBrief: "プロジェクト概要をコピーしました。",
      copyFallback: "上の Gmail または Outlook を選択してください。",
      subjectLabel: "件名：",
      followUpEmail: "メールで連絡する",
      followUpWa: "WhatsApp で連絡する",
      validationErr: "お名前、メールアドレス、プロジェクト概要をご入力ください。",
      readyMsg: "送信準備が整いました。下のメールまたは WhatsApp からお送りください。",
      submitting: "送信中…",
      sendBtn: "お問い合わせを送信",
      savedToast: "お問い合わせを送信しました。",
      savedWithRef: function (id) { return "ありがとうございます。お問い合わせ（#" + id + "）を受け付けました。通常 24 時間以内に返信いたします（月〜土）。"; },
      savedNoRef: "ありがとうございます。お問い合わせを受け付けました。通常 24 時間以内に返信いたします（月〜土）。",
      submitErrSuffix: " 下のメールまたは WhatsApp から直接お送りいただけます。",
      fallbackDesc: "下のフォームをご入力ください（アカウント不要）。送信するとメールまたは WhatsApp 用の文面が準備されます。"
    }
  };

  function getContactLang() {
    var code = "us";
    try { code = window.EGN_LANG || localStorage.getItem("egn-lang") || "us"; } catch (e) {}
    return CONTACT_I18N[code] ? code : "us";
  }

  function getContactStrings(code) {
    return CONTACT_I18N[code] || CONTACT_I18N[getContactLang()] || CONTACT_I18N.us;
  }
  window.EGN_CONTACT_STRINGS = getContactStrings;

  // Email chooser modal (fixes mailto: failing inside iframes or without a default desktop mail app)
  var emailBackdrop = null;
  function getEmailModal() {
    if (emailBackdrop) return emailBackdrop;
    emailBackdrop = document.createElement("div");
    emailBackdrop.className = "mail-backdrop";
    emailBackdrop.setAttribute("role", "dialog");
    emailBackdrop.setAttribute("aria-modal", "true");
    emailBackdrop.setAttribute("aria-labelledby", "mailModalTitle");
    emailBackdrop.setAttribute("translate", "no");
    emailBackdrop.innerHTML =
      '<div class="mail-modal">' +
        '<button type="button" class="mail-close" aria-label="Close">×</button>' +
        '<h3 id="mailModalTitle"></h3>' +
        '<p id="mailModalDesc"></p>' +
        '<div class="mail-opts">' +
          '<a class="mail-opt primary" id="mailOptGmail" target="_blank" rel="noopener"><span id="mailGmailLabel"></span><small id="mailGmailHint"></small></a>' +
          '<a class="mail-opt" id="mailOptOutlook" target="_blank" rel="noopener"><span id="mailOutlookLabel"></span><small id="mailOutlookHint"></small></a>' +
          '<a class="mail-opt" id="mailOptDefault"><span id="mailDefaultLabel"></span><small id="mailDefaultHint"></small></a>' +
          '<button type="button" class="mail-opt" id="mailOptCopy"><span id="mailCopyLabel"></span><small id="mailCopyHint"></small></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(emailBackdrop);
    var closeBtn = qs(".mail-close", emailBackdrop);
    closeBtn.addEventListener("click", function () { emailBackdrop.classList.remove("open"); });
    emailBackdrop.addEventListener("click", function (ev) {
      if (ev.target === emailBackdrop) emailBackdrop.classList.remove("open");
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && emailBackdrop.classList.contains("open")) {
        emailBackdrop.classList.remove("open");
      }
    });
    return emailBackdrop;
  }

  function openEmailChooser(to, subject, body, opts) {
    var modal = getEmailModal();
    var code = getContactLang();
    var s = getContactStrings(code);
    modal.setAttribute("dir", code === "ar" ? "rtl" : "ltr");
    var encTo = encodeURIComponent(to);
    var encSu = subject ? encodeURIComponent(subject) : "";
    var encBo = body ? encodeURIComponent(body) : "";
    var gmailUrl = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encTo +
      (encSu ? "&su=" + encSu : "") + (encBo ? "&body=" + encBo : "");
    var outlookUrl = "https://outlook.live.com/mail/0/deeplink/compose?to=" + encTo +
      (encSu ? "&subject=" + encSu : "") + (encBo ? "&body=" + encBo : "");
    var mailtoParams = [];
    if (encSu) mailtoParams.push("subject=" + encSu);
    if (encBo) mailtoParams.push("body=" + encBo);
    var mailtoUrl = "mailto:" + to + (mailtoParams.length ? "?" + mailtoParams.join("&") : "");

    var gmail = qs("#mailOptGmail", modal);
    var outlook = qs("#mailOptOutlook", modal);
    var def = qs("#mailOptDefault", modal);
    var copyBtn = qs("#mailOptCopy", modal);
    var copyLabel = qs("#mailCopyLabel", modal);
    var title = qs("#mailModalTitle", modal);
    var desc = qs("#mailModalDesc", modal);

    var closeBtn = qs(".mail-close", modal);
    if (closeBtn) closeBtn.setAttribute("aria-label", getUiToasts(code).close);
    qs("#mailGmailLabel", modal).textContent = s.gmail;
    qs("#mailGmailHint", modal).textContent = s.webCompose;
    qs("#mailOutlookLabel", modal).textContent = s.outlook;
    qs("#mailOutlookHint", modal).textContent = s.webCompose;
    qs("#mailDefaultLabel", modal).textContent = s.defaultMail;
    qs("#mailDefaultHint", modal).textContent = s.systemApp;
    qs("#mailCopyHint", modal).textContent = s.clipboard;

    title.textContent = (opts && opts.title) || s.modalTitleDefault;
    desc.textContent = (opts && opts.desc) || s.modalDescDefault;
    gmail.href = gmailUrl;
    outlook.href = outlookUrl;
    def.href = mailtoUrl;

    var copyText = (opts && opts.copyText) || to;
    copyLabel.textContent = (opts && opts.copyLabel) || s.copyAddr;
    copyBtn.onclick = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyText).then(function () {
          toast((opts && opts.toastMsg) || s.copiedAddr);
        }).catch(function () {
          toast(s.copyFallback);
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = copyText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); toast((opts && opts.toastMsg) || s.copiedAddr); }
        catch (e) { toast(s.copyFallback); }
        ta.remove();
      }
      modal.classList.remove("open");
    };

    modal.classList.add("open");
  }
  window.EGN_OPEN_EMAIL_CHOOSER = openEmailChooser;

  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest('a[href^="mailto:"]') : null;
    if (!link) return;
    if (link.id === "mailOptDefault") return;
    ev.preventDefault();
    var raw = link.getAttribute("href").slice(7);
    var parts = raw.split("?");
    var to = decodeURIComponent(parts[0] || "actuarynyoike@gmail.com");
    var q = new URLSearchParams(parts[1] || "");
    openEmailChooser(to, q.get("subject") || "", q.get("body") || "");
  });

  // Contact form prefill from ?service=, ?engagement=, and ?call=scoping query parameters
  var cf = qs("#contactForm");
  if (cf) {
    var params = new URLSearchParams(location.search);
    var svc = params.get("service");
    var eng = params.get("engagement");
    var callParam = params.get("call");
    var sel = qs("#cfService");
    var engSel = qs("#cfEngagement");
    var msgEl = qs("#cfMsg");
    var quickWaBtn = qs("#quickWaSlotBtn") || qs('.scoping-actions a[href*="wa.me/"]');
    var lastAutoTemplate = "";
    var activeStarterEng = "";

    function selectByText(selectEl, val) {
      if (!selectEl || !val) return false;
      for (var i = 0; i < selectEl.options.length; i++) {
        if (selectEl.options[i].value === val || selectEl.options[i].text === val) {
          selectEl.selectedIndex = i;
          return true;
        }
      }
      return false;
    }

    function updateQuickWaLink(code) {
      if (!quickWaBtn) return;
      var s = getContactStrings(code);
      quickWaBtn.href = "https://wa.me/254742419979?text=" + encodeURIComponent(s.waCallText);
    }

    function applyCallTemplate(forceUpdate) {
      selectByText(engSel, "20 Min Scoping Call");
      activeStarterEng = "";
      var s = getContactStrings(getContactLang());
      if (msgEl && (!msgEl.value.trim() || (forceUpdate && msgEl.value === lastAutoTemplate))) {
        msgEl.value = s.callTemplate;
        lastAutoTemplate = s.callTemplate;
      }
    }

    function applyStarterTemplate(engName, forceUpdate) {
      activeStarterEng = engName;
      var s = getContactStrings(getContactLang());
      var localizedEng = localizeOption("engagement", engName);
      var next = s.starterPrefix + localizedEng + s.starterRest;
      if (msgEl && (!msgEl.value.trim() || (forceUpdate && msgEl.value === lastAutoTemplate))) {
        msgEl.value = next;
        lastAutoTemplate = next;
      }
    }

    updateQuickWaLink(getContactLang());

    if (svc) selectByText(sel, svc);
    if (eng) {
      selectByText(engSel, eng);
      applyStarterTemplate(eng, false);
    } else if (callParam === "scoping") {
      applyCallTemplate(false);
    }

    var callBtn = qs("#requestCallBtn");
    if (callBtn) {
      callBtn.addEventListener("click", function () {
        applyCallTemplate(true);
        cf.scrollIntoView({ behavior: "smooth", block: "start" });
        var nameInput = qs("#cfName");
        if (nameInput) setTimeout(function () { nameInput.focus(); }, 250);
      });
    }

    document.addEventListener("egn:langchange", function (event) {
      var code = event && event.detail && event.detail.code ? event.detail.code : getContactLang();
      updateQuickWaLink(code);
      if (msgEl && lastAutoTemplate && msgEl.value === lastAutoTemplate) {
        if (activeStarterEng) {
          applyStarterTemplate(activeStarterEng, true);
        } else {
          applyCallTemplate(true);
        }
      }
    });

    cf.addEventListener("submit", function (e) {
      if (cf.dataset.apiHandled === "true") return;
      e.preventDefault();
      var s = getContactStrings(getContactLang());
      var n = qs("#cfName").value.trim();
      var em = qs("#cfEmail").value.trim();
      var sv = (sel && sel.value) || s.generalInquiry;
      var en = (engSel && engSel.value) || "";
      var svLabel = localizeOption("service", sv);
      var enLabel = en ? localizeOption("engagement", en) : "";
      var ms = qs("#cfMsg").value.trim();
      var subjectLabel = enLabel ? enLabel + " (" + svLabel + ")" : svLabel;
      var subject = s.subjectPrefix + subjectLabel + s.fromWord + n;
      var body =
        s.labels.name + n +
        "\n" + s.labels.email + em +
        (enLabel ? "\n" + s.labels.engagement + enLabel : "") +
        "\n" + s.labels.service + svLabel +
        "\n\n" + ms;
      openEmailChooser("actuarynyoike@gmail.com", subject, body, {
        title: en === "20 Min Scoping Call" ? s.modalTitleCall : s.modalTitleBrief,
        desc: s.modalDescReady,
        copyText: s.subjectLabel + subject + "\n\n" + body,
        copyLabel: en === "20 Min Scoping Call" ? s.copyCall : s.copyBrief,
        toastMsg: s.copiedBrief
      });
    });
  }

  // Top-right multi-language dropdown (English US is default)
  var LANG_KEY = "egn-lang";
  var LANG_OPTIONS = [
    { code: "us", short: "US", label: "English (US)", htmlLang: "en-US", mode: "native" },
    { code: "uk", short: "UK", label: "English (UK)", htmlLang: "en-GB", mode: "native" },
    { code: "fr", short: "FR", label: "Français (French)", htmlLang: "fr", mode: "gt" },
    { code: "es", short: "ES", label: "Español (Spanish)", htmlLang: "es", mode: "gt" },
    { code: "de", short: "DE", label: "Deutsch (German)", htmlLang: "de", mode: "gt" },
    { code: "pt", short: "PT", label: "Português (Portuguese)", htmlLang: "pt", mode: "gt" },
    { code: "sw", short: "SW", label: "Kiswahili (Swahili)", htmlLang: "sw", mode: "gt" },
    { code: "ar", short: "AR", label: "العربية (Arabic)", htmlLang: "ar", mode: "gt" },
    { code: "ru", short: "RU", label: "Русский (Russian)", htmlLang: "ru", mode: "gt" },
    { code: "zh-CN", short: "ZH", label: "中文 (Chinese)", htmlLang: "zh-CN", mode: "gt" },
    { code: "ja", short: "JA", label: "日本語 (Japanese)", htmlLang: "ja", mode: "gt" }
  ];

  var LANG_PAIRS = [
    ["modeling", "modelling"],
    ["modeled", "modelled"],
    ["visualization", "visualisation"],
    ["visualizations", "visualisations"],
    ["organization", "organisation"],
    ["organizations", "organisations"],
    ["analyze", "analyse"],
    ["analyzed", "analysed"],
    ["analyzing", "analysing"],
    ["optimization", "optimisation"],
    ["optimized", "optimised"],
    ["optimizing", "optimising"],
    ["summarize", "summarise"],
    ["summarized", "summarised"],
    ["anonymized", "anonymised"],
    ["anonymization", "anonymisation"],
    ["realized", "realised"],
    ["parameterized", "parameterised"],
    ["inquiry", "enquiry"],
    ["inquiries", "enquiries"],
    ["program", "programme"],
    ["programs", "programmes"],
    ["gray", "grey"],
    ["center", "centre"],
    ["color", "colour"],
    ["behavior", "behaviour"]
  ];

  var gtLoaded = false;
  var gtLoading = false;
  var gtActive = false;

  function findLangOption(code) {
    for (var i = 0; i < LANG_OPTIONS.length; i++) {
      if (LANG_OPTIONS[i].code === code) return LANG_OPTIONS[i];
    }
    return LANG_OPTIONS[0];
  }

  function matchCase(source, target) {
    if (source === source.toUpperCase()) return target.toUpperCase();
    if (source.charAt(0) === source.charAt(0).toUpperCase()) {
      return target.charAt(0).toUpperCase() + target.slice(1);
    }
    return target;
  }

  function convertLanguageText(text, targetLang) {
    var out = text;
    var toUk = targetLang === "uk";
    for (var i = 0; i < LANG_PAIRS.length; i++) {
      var fromWord = toUk ? LANG_PAIRS[i][0] : LANG_PAIRS[i][1];
      var toWord = toUk ? LANG_PAIRS[i][1] : LANG_PAIRS[i][0];
      var re = new RegExp("\\b" + fromWord + "\\b", "gi");
      out = out.replace(re, function (matched) {
        return matchCase(matched, toWord);
      });
    }
    return out;
  }

  function cookieSuffix() {
    return location.protocol === "https:" ? "; path=/; SameSite=None; Secure" : "; path=/; SameSite=Lax";
  }

  function clearGoogTransCookie() {
    var exp = "Thu, 01 Jan 1970 00:00:00 GMT";
    var attrs = cookieSuffix();
    document.cookie = "googtrans=; expires=" + exp + attrs;
    document.cookie = "googtrans=; expires=" + exp + "; path=/";
    var host = location.hostname;
    if (host && host.indexOf(".") !== -1) {
      document.cookie = "googtrans=; expires=" + exp + attrs + "; domain=" + host;
      document.cookie = "googtrans=; expires=" + exp + attrs + "; domain=." + host;
    }
  }

  function setGoogTransCookie(langCode) {
    var attrs = cookieSuffix();
    document.cookie = "googtrans=/en/" + langCode + attrs;
    var host = location.hostname;
    if (host && host.indexOf(".") !== -1) {
      document.cookie = "googtrans=/en/" + langCode + attrs + "; domain=." + host;
    }
  }

  function applyNativeEnglish(langCode) {
    var normalized = langCode === "uk" ? "uk" : "us";
    document.documentElement.lang = normalized === "uk" ? "en-GB" : "en-US";
    document.documentElement.dir = "ltr";

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        var tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "PRE" || tag === "NOSCRIPT") {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest && parent.closest(".lang-dd")) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var node;
    while ((node = walker.nextNode())) {
      var nextVal = convertLanguageText(node.nodeValue, normalized);
      if (nextVal !== node.nodeValue) node.nodeValue = nextVal;
    }

    document.title = convertLanguageText(document.title, normalized);
    qsa("input[placeholder], textarea[placeholder]").forEach(function (el) {
      var ph = el.getAttribute("placeholder");
      if (ph) el.setAttribute("placeholder", convertLanguageText(ph, normalized));
    });
  }

  function triggerGoogleTranslate(langCode, attempt) {
    var combo = document.querySelector(".goog-te-combo");
    var hasOption = false;
    if (combo && combo.options && combo.options.length > 1) {
      for (var i = 0; i < combo.options.length; i++) {
        if (combo.options[i].value === langCode) {
          hasOption = true;
          combo.selectedIndex = i;
          break;
        }
      }
    }
    if (combo && hasOption) {
      combo.value = langCode;
      combo.dispatchEvent(new Event("change", { bubbles: true, cancelable: true }));
      gtActive = true;
      document.documentElement.lang = langCode;
      document.documentElement.dir = langCode === "ar" ? "rtl" : "ltr";
      return;
    }
    if ((attempt || 0) < 40) {
      setTimeout(function () {
        triggerGoogleTranslate(langCode, (attempt || 0) + 1);
      }, 200);
    } else {
      toast(getUiToasts().translateBlocked);
    }
  }

  function ensureGoogleTranslate(langCode) {
    setGoogTransCookie(langCode);
    if (!qs("#google_translate_element")) {
      var holder = document.createElement("div");
      holder.id = "google_translate_element";
      holder.setAttribute("aria-hidden", "true");
      document.body.appendChild(holder);
    }
    if (gtLoaded) {
      triggerGoogleTranslate(langCode, 0);
      return;
    }
    if (gtLoading) return;
    gtLoading = true;

    window.egnGoogleTranslateInit = function () {
      gtLoaded = true;
      gtLoading = false;
      if (window.google && window.google.translate && window.google.translate.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "fr,es,de,pt,sw,ar,ru,zh-CN,ja",
            autoDisplay: false,
            multilanguagePage: true
          },
          "google_translate_element"
        );
      }
      var target = window.EGN_PENDING_GT || langCode;
      setTimeout(function () {
        triggerGoogleTranslate(target, 0);
      }, 150);
    };

    var sc = document.createElement("script");
    sc.src = "https://translate.google.com/translate_a/element.js?cb=egnGoogleTranslateInit";
    sc.async = true;
    sc.onerror = function () {
      gtLoading = false;
      toast(getUiToasts().translateLoadErr);
    };
    document.head.appendChild(sc);
  }

  function updateDropdownUI(code) {
    var opt = findLangOption(code);
    var labelEl = qs("#langCurrentLabel");
    if (labelEl) labelEl.textContent = opt.short;
    qsa(".lang-option").forEach(function (btn) {
      var isActive = btn.getAttribute("data-lang") === opt.code;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", isActive ? "true" : "false");
    });
    window.EGN_LANG = opt.code;
    try {
      document.dispatchEvent(new CustomEvent("egn:langchange", { detail: { code: opt.code } }));
    } catch (e) {}
  }

  function selectLanguage(code, isInitial) {
    var opt = findLangOption(code);
    try { localStorage.setItem(LANG_KEY, opt.code); } catch (e) {}
    updateDropdownUI(opt.code);

    if (opt.mode === "native") {
      clearGoogTransCookie();
      if (gtActive && !isInitial) {
        location.reload();
        return;
      }
      applyNativeEnglish(opt.code);
      if (!isInitial) {
        toast(getUiToasts(opt.code).langSet(opt.label));
      }
      return;
    }

    // Ensure source English is US before external translation runs
    if (!gtActive) applyNativeEnglish("us");
    window.EGN_PENDING_GT = opt.code;
    ensureGoogleTranslate(opt.code);
    if (!isInitial) {
      toast(getUiToasts(opt.code).translating(opt.label));
    }
  }

  function createGlobeIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    var circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "9");
    svg.appendChild(circle);

    var p1 = document.createElementNS(ns, "path");
    p1.setAttribute("d", "M3 12h18");
    svg.appendChild(p1);

    var p2 = document.createElementNS(ns, "path");
    p2.setAttribute("d", "M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18");
    svg.appendChild(p2);

    return svg;
  }

  function initLanguageSwitcher() {
    var navInner = qs(".nav-inner");
    if (!navInner || qs(".lang-dd")) return;

    // Prevent machine translation from mangling the EN brand monogram
    var brandMark = qs(".brand-mark");
    if (brandMark) brandMark.setAttribute("translate", "no");

    var endWrap = document.createElement("div");
    endWrap.className = "nav-end";

    var dd = document.createElement("div");
    dd.className = "lang-dd";
    dd.setAttribute("translate", "no");

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "lang-trigger";
    trigger.id = "langTrigger";
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", "langMenu");
    trigger.setAttribute("aria-label", "Choose language");
    trigger.appendChild(createGlobeIcon());

    var labelSpan = document.createElement("span");
    labelSpan.id = "langCurrentLabel";
    labelSpan.textContent = "US";
    trigger.appendChild(labelSpan);

    var caret = document.createElement("span");
    caret.className = "lang-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "▾";
    trigger.appendChild(caret);

    var menu = document.createElement("div");
    menu.className = "lang-menu hidden";
    menu.id = "langMenu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Select language");

    function closeMenu() {
      menu.classList.add("hidden");
      trigger.setAttribute("aria-expanded", "false");
    }

    LANG_OPTIONS.forEach(function (opt) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "lang-option";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("data-lang", opt.code);
      item.setAttribute("aria-checked", opt.code === "us" ? "true" : "false");

      var nameSpan = document.createElement("span");
      nameSpan.textContent = opt.label;
      var codeSpan = document.createElement("small");
      codeSpan.textContent = opt.short;
      item.appendChild(nameSpan);
      item.appendChild(codeSpan);

      item.addEventListener("click", function () {
        closeMenu();
        selectLanguage(opt.code, false);
      });
      menu.appendChild(item);
    });

    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = menu.classList.contains("hidden");
      menu.classList.toggle("hidden", !open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", function (event) {
      if (!dd.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    dd.appendChild(trigger);
    dd.appendChild(menu);
    endWrap.appendChild(dd);

    var hamb = qs("#hambBtn");
    if (hamb && hamb.parentElement === navInner) {
      navInner.appendChild(endWrap);
      endWrap.appendChild(hamb);
    } else {
      navInner.appendChild(endWrap);
    }

    var saved = "us";
    try {
      var stored = localStorage.getItem(LANG_KEY);
      if (stored && findLangOption(stored).code === stored) saved = stored;
    } catch (e) {}

    updateDropdownUI(saved);
    if (saved !== "us") {
      selectLanguage(saved, true);
    } else {
      clearGoogTransCookie();
      document.documentElement.lang = "en-US";
    }
  }

  initLanguageSwitcher();
})();
