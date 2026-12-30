export const cvProfile = {
  fullName: "Ahmad Raihan Khomeini Saputra",
  shortName: "Ahmad Raihan",
  location: "Semarang, Indonesia",
  email: "ahmadraihan607@gmail.com",
  phone: "088216418544",
  whatsapp: "6288216418544",
  github: "https://github.com/hanmeini",
  githubLabel: "github.com/hanmeini",
  instagram: "https://www.instagram.com/hanmeini_/",
  website: "https://www.hanmeini.my.id",
  websiteLabel: "hanmeini.my.id",
  cvPath: "/CV_Ahmad_Raihan.pdf",
  cvDownloadName: "CV_Ahmad_Raihan_Khomeini_Saputra.pdf",
};

export const educationList = [
  {
    institution: "Universitas Negeri Semarang (UNNES)",
    degree: "B.Sc. in Informatics Engineering (Teknik Informatika)",
    location: "Semarang, Indonesia",
    period: "Aug 2026 – Present",
  },
  {
    institution: "SMKN 8 Semarang",
    degree: "Software Engineering and Game Development (PPLG)",
    location: "Semarang, Indonesia",
    period: "Jun 2023 – May 2026",
  },
];

export const cvExperiences = [
  {
    id: "cv-synergy-mondo",
    matchKey: "synergy mondo",
    title: "Fullstack Developer – CV. Synergy Mondo Technologies",
    categories: "Work Experience · Jun 2026 – Present",
    description:
      "• Engineered an enterprise-grade Web ERP system from scratch using PHP Native and MySQL to automate business and financial workflows for an accounting consultancy firm.\n• Modernized legacy deployment practices by establishing standard Git version control pipelines and structured configuration architecture.\n• Designed robust backend algorithms to handle complex accounting calculation modules and core database schemas for daily corporate operations.",
    created_at: "2026-06-20T00:00:00.000Z",
    isWork: true,
  },
  {
    id: "cv-can-creative",
    matchKey: "can creative",
    title: "Frontend Developer Intern – PT. Cipta Anya Nugraha (Can Creative)",
    categories: "Internship · Dec 2025 – Mar 2026",
    description:
      "• Accelerated UI development and slicing time by ~30% across major enterprise projects, including Libas (police reporting platform) and PHRI (Indonesian Hotel & Restaurant Association), using modular Nuxt.js components.\n• Slashed page load times by ~40% via REST API integration, data caching, and NuxtImg optimizations for high-traffic public service web applications.\n• Enhanced platform SEO and accessibility by configuring dynamic SSR meta tags and i18n multi-language support.",
    created_at: "2026-03-31T00:00:00.000Z",
    isWork: true,
  },
];

export const skillsGroups = [
  {
    category: "Languages",
    items: ["JavaScript", "TypeScript", "PHP"],
  },
  {
    category: "Frameworks & Libraries",
    items: ["React.js", "Next.js", "Nuxt.js", "Laravel"],
  },
  {
    category: "Tools & Technologies",
    items: [
      "Git",
      "GitHub",
      "AI Coding Tools (Antigravity, Agentic CLI)",
      "REST APIs",
      "Tailwind CSS",
      "Supabase",
      "Firebase",
      "Vercel",
      "Docker",
      "CPanel",
    ],
  },
];

export const awardsSummary = [
  "Binus University: 1st Place – Software Engineering Development and Logical Competition / SDLC (2025)",
  "Yogyakarta University of Technology: 1st Place – FusionTech Challenge: Project-Based Programming (2025)",
  "Dian Nuswantoro University: 2nd Place (2026) & 3rd Place (2025) – National Web Design IT Competition",
  "Top 5 Hackathon (Honorable Mention) – DINACOM 11.0 App Competition (2026)",
];

/**
 * Fix known typos in certificate titles fetched from Firestore.
 */
export function normalizeCertificateTitle(title) {
  if (!title) return "";
  return title
    .replace(/\b2rd\b/gi, "2nd")
    .replace(/\bFinnalis\b/gi, "Finalist");
}

/**
 * Merge official CV work experiences with Firestore experiences,
 * upgrading matching entries and ensuring CV roles are always shown first
 * without duplicates.
 */
export function mergeExperiences(firestoreExperiences = []) {
  const cvByKey = new Map(cvExperiences.map((e) => [e.matchKey, e]));
  const matchedKeys = new Set();

  const normalizedFirestore = firestoreExperiences.map((exp) => {
    const titleLower = (exp.title || "").toLowerCase();
    for (const [key, cvExp] of cvByKey.entries()) {
      if (titleLower.includes(key)) {
        matchedKeys.add(key);
        return {
          ...exp,
          title: cvExp.title,
          categories: cvExp.categories,
          description: cvExp.description,
          isWork: true,
        };
      }
    }
    return exp;
  });

  const missingCvExperiences = cvExperiences.filter(
    (cvExp) => !matchedKeys.has(cvExp.matchKey)
  );

  return [...missingCvExperiences, ...normalizedFirestore];
}
