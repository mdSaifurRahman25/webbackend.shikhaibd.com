export type SupportedLocale = "bn" | "en";

export type BlogCategory =
  | "guides"
  | "comparisons"
  | "case-studies"
  | "tutorials";

export type InstitutionType =
  | "school"
  | "madrasa"
  | "coaching"
  | "online_teacher"
  | "other";

export type LeadStatus = "new" | "contacted" | "demo_scheduled" | "converted";

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogBlock {
  type: "paragraph" | "list" | "table" | "callout" | "checklist" | "stat_cards";
  text?: string;
  ordered?: boolean;
  items?: string[];
  caption?: string;
  headers?: string[];
  rows?: string[][];
}
