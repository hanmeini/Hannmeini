export type ExperienceType = "work" | "competition" | "academic";

export interface AdminSession {
  uid: string;
  email: string;
  name: string;
  picture: string | null;
  exp?: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category?: string;
  image_url?: string;
  imageUrl?: string;
  bgColor?: string;
  github_url?: string;
  live_url?: string;
  project_date?: string;
  technology_ids?: string[];
  technologies?: string[];
  is_archived?: boolean;
  created_at?: string;
}

export interface Experience {
  id: string;
  title: string;
  categories?: string;
  description?: string;
  created_at?: string;
  type?: ExperienceType;
}

export interface CvExperience extends Experience {
  matchKey: string;
  type: "work";
}

export interface Certificate {
  id: string;
  title: string;
  description?: string;
  issuing_organization?: string;
  issue_date?: string;
  credential_url?: string;
  image_url?: string;
}

export interface Technology {
  id: string;
  name: string;
  created_at?: string;
}

export interface CvProfile {
  fullName: string;
  shortName: string;
  location: string;
  email: string;
  phone: string;
  whatsapp: string;
  github: string;
  githubLabel: string;
  instagram: string;
  website: string;
  websiteLabel: string;
  cvPath: string;
  cvDownloadName: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  location: string;
  period: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}
