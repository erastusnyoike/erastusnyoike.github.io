/* Single source of truth for verified public profile facts (no private IDs, postal address, or referee contacts). */
window.EGN_PROFILE = {
  identity: {
    name: "Erastus Nyoike",
    title: "Financial Engineer, Actuarial Scientist & Data Scientist",
    location: "Juja Town, Kenya (remote-first, EAT UTC+3)",
    email: "actuarynyoike@gmail.com",
    emailLink: "mailto:actuarynyoike@gmail.com",
    whatsapp: "https://wa.me/254742419979",
    phone: "+254 742 419 979",
    credly: "https://www.credly.com/users/erastus-nyoike/badges/credly",
    credlyMscfeBadge: "https://www.credly.com/badges/ed20c1cd-c480-475b-ab3a-7cdec228c56e",
    credlyFfeBadge: "https://www.credly.com/badges/e973bd65-bd27-4aa3-b6f5-7d76ae129181",
    credlyAdslBadge: "https://www.credly.com/badges/e3a41c46-ff68-4599-9a3d-939df4941459",
    linkedin: "https://linkedin.com/in/erastus-nyoike-97862b2b3/",
    github: "https://github.com/erastusnyoike",
    siteUrl: "https://erastusnyoike-github-io.actuarynyoike.workers.dev/"
  },
  pages: [
    { path: "/", label: "Home" },
    { path: "/research/", label: "Research" },
    { path: "/capstone/", label: "Capstone" },
    { path: "/notes/", label: "Notes" },
    { path: "/credentials/", label: "Credentials" },
    { path: "/transcript/", label: "Transcript" },
    { path: "/services/", label: "Services" },
    { path: "/contact/", label: "Contact" }
  ],
  services: [
    "Quantitative Research & Financial Modelling",
    "Portfolio Optimization, Derivatives & Hedging",
    "Risk Management & Actuarial Consulting",
    "Macro-Financial & Market Structure Research",
    "Machine Learning, Econometrics & AI Solutions",
    "Data Engineering, Databases & API Pipelines",
    "Data Analytics & Business Intelligence",
    "Statistical & Survey Consulting",
    "Financial Governance, Accounting, Tax & Training"
  ],
  capstone: {
    course: "MScFE 690",
    title: "Effect of Market Regime on Option Volatility: Building a Dynamic Adaptive Options Trading System for the NASDAQ-100 (NDX)",
    group: "17850",
    coauthor: "Given Phazamisa Mashele",
    instructor: "Professor Tiberiu Stoica",
    date: "November 2026",
    grade: "100% (Excellent)",
    sharpe: "13.535",
    sortino: "30.964",
    staticSortino: "3.27",
    maxDD: "-2.1%",
    cagr: "10.9%",
    regimeAlpha: "18.53%",
    volHarvestAlpha: "81.47%",
    persistence: "98.2%",
    var99: "-20.04%",
    es99: "-23.50%",
    seedSensitivity: "19.68–32.67"
  }
};
