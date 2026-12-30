import type {
  CvExperience,
  CvProfile,
  EducationItem,
  Experience,
  ExperienceType,
  SkillGroup,
} from "@/types";

export const cvProfile: CvProfile = {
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

export const educationList: EducationItem[] = [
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

export const cvExperiences: CvExperience[] = [
  {
    id: "cv-synergy-mondo",
    matchKey: "synergy mondo",
    title: "Fullstack Developer – CV. Synergy Mondo Technologies",
    categories: "Work Experience · Jun 2026 – Present",
    description:
      "• Engineered an enterprise-grade Web ERP system from scratch using PHP Native and MySQL to automate business and financial workflows for an accounting consultancy firm.\n• Modernized legacy deployment practices by establishing standard Git version control pipelines and structured configuration architecture.\n• Designed robust backend algorithms to handle complex accounting calculation modules and core database schemas for daily corporate operations.",
    created_at: "2026-06-20T00:00:00.000Z",
    type: "work",
  },
  {
    id: "cv-can-creative",
    matchKey: "can creative",
    title: "Frontend Developer Intern – PT. Cipta Anya Nugraha (Can Creative)",
    categories: "Internship · Dec 2025 – Mar 2026",
    description:
      "• Accelerated UI development and slicing time by ~30% across major enterprise projects, including Libas (police reporting platform) and PHRI (Indonesian Hotel & Restaurant Association), using modular Nuxt.js components.\n• Slashed page load times by ~40% via REST API integration, data caching, and NuxtImg optimizations for high-traffic public service web applications.\n• Enhanced platform SEO and accessibility by configuring dynamic SSR meta tags and i18n multi-language support.",
    created_at: "2026-03-31T00:00:00.000Z",
    type: "work",
  },
];

export const skillsGroups: SkillGroup[] = [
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

export const awardsSummary: string[] = [
  "Binus University: 1st Place – Software Engineering Development and Logical Competition / SDLC (2025)",
  "Yogyakarta University of Technology: 1st Place – FusionTech Challenge: Project-Based Programming (2025)",
  "Dian Nuswantoro University: 2nd Place (2026) & 3rd Place (2025) – National Web Design IT Competition",
  "Top 5 Hackathon (Honorable Mention) – DINACOM 11.0 App Competition (2026)",
];

export function normalizeCertificateTitle(title?: string): string {
  if (!title) return "";
  return title
    .replace(/\b2rd\b/gi, "2nd")
    .replace(/\bFinnalis\b/gi, "Finalist");
}

export function classifyExperience(exp: Experience): ExperienceType {
  if (
    exp.type === "work" ||
    exp.type === "competition" ||
    exp.type === "academic"
  ) {
    return exp.type;
  }

  const combined = `${exp.title || ""} ${exp.categories || ""}`.toLowerCase();

  // Check explicit academic projects first
  if (
    combined.includes("pjbl") ||
    combined.includes("academic project") ||
    combined.includes("final semester project")
  ) {
    return "academic";
  }

  // Check competitions & achievements before role titles (e.g., "Finalist & Frontend Developer")
  if (
    combined.includes("competition") ||
    combined.includes("finalist") ||
    combined.includes("winner") ||
    combined.includes("place") ||
    combined.includes("runner-up") ||
    combined.includes("hackathon") ||
    combined.includes("lomba") ||
    combined.includes("beefest") ||
    combined.includes("udinus") ||
    combined.includes("dinacom") ||
    combined.includes("fusiontech") ||
    combined.includes("achievement") ||
    combined.includes("championship")
  ) {
    return "competition";
  }

  // Check professional work & internships
  if (
    combined.includes("synergy mondo") ||
    combined.includes("can creative") ||
    combined.includes("intern") ||
    combined.includes("magang") ||
    combined.includes("work experience") ||
    combined.includes("fullstack developer") ||
    combined.includes("full-stack developer") ||
    combined.includes("backend developer") ||
    combined.includes("frontend developer") ||
    combined.includes("software engineer")
  ) {
    return "work";
  }

  return "competition";
}

export function getExperienceTypeLabel(type: ExperienceType): string {
  switch (type) {
    case "work":
      return "Work Experience";
    case "academic":
      return "Academic Project";
    case "competition":
    default:
      return "Competition & Achievement";
  }
}

export function mergeExperiences(
  firestoreExperiences: Experience[] = []
): Experience[] {
  const cvByKey = new Map(cvExperiences.map((e) => [e.matchKey, e]));
  const matchedKeys = new Set<string>();

  const normalizedFirestore: Experience[] = firestoreExperiences.map((exp) => {
    const titleLower = (exp.title || "").toLowerCase();
    for (const [key, cvExp] of cvByKey.entries()) {
      if (titleLower.includes(key)) {
        matchedKeys.add(key);
        return {
          ...exp,
          title: cvExp.title,
          categories: cvExp.categories,
          description: cvExp.description,
          type: "work",
        };
      }
    }
    return {
      ...exp,
      type: classifyExperience(exp),
    };
  });

  const missingCvExperiences: Experience[] = cvExperiences
    .filter((cvExp) => !matchedKeys.has(cvExp.matchKey))
    .map(({ matchKey: _matchKey, ...rest }) => rest);

  return [...missingCvExperiences, ...normalizedFirestore];
}

export interface SplitExperiencesResult {
  workExperiences: Experience[];
  competitionExperiences: Experience[];
  academicExperiences: Experience[];
}

export function splitExperiences(
  experiences: Experience[]
): SplitExperiencesResult {
  const workExperiences: Experience[] = [];
  const competitionExperiences: Experience[] = [];
  const academicExperiences: Experience[] = [];

  for (const exp of experiences) {
    const expType = classifyExperience(exp);
    const enriched: Experience = { ...exp, type: expType };
    if (expType === "work") {
      workExperiences.push(enriched);
    } else if (expType === "academic") {
      academicExperiences.push(enriched);
    } else {
      competitionExperiences.push(enriched);
    }
  }

  return {
    workExperiences,
    competitionExperiences,
    academicExperiences,
  };
}
