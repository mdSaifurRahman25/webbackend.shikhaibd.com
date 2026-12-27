import { Schema, model, type Document } from "mongoose";

export interface ISiteSetting extends Document {
  key: string;
  siteName: string;
  siteTagline?: string;
  logoUrl?: string;
  faviconUrl?: string;
  defaultTitleBn: string;
  defaultTitleEn: string;
  defaultDescriptionBn: string;
  defaultDescriptionEn: string;
  defaultKeywords: string[];
  allowIndexing: boolean;
  gtmId?: string;
  whatsappNumber?: string;
  supportEmail?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  linkedinUrl?: string;
  footerCopyright?: string;
  // Custom SMTP settings for Replies, Lead Notifications & Newsletter
  smtpEnabled: boolean;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  smtpPass?: string;
  smtpFromName?: string;
  smtpFromEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingSchema = new Schema<ISiteSetting>(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    siteName: { type: String, required: true, default: "ShikhaiBD" },
    siteTagline: {
      type: String,
      trim: true,
      default: "বাংলাদেশের সেরা হোয়াইট-লেবেল LMS ও এক্সাম প্ল্যাটফর্ম",
    },
    logoUrl: { type: String, trim: true, default: "" },
    faviconUrl: { type: String, trim: true, default: "" },
    defaultTitleBn: {
      type: String,
      default: "ShikhaiBD — বাংলাদেশের সেরা অনলাইন কোর্স ও কোচিং LMS সফটওয়্যার",
    },
    defaultTitleEn: {
      type: String,
      default: "ShikhaiBD — Multi-Tenant LMS & Coaching Software in Bangladesh",
    },
    defaultDescriptionBn: {
      type: String,
      default:
        "নিজের সাবডোমেইন বা কাস্টম ডোমেইনে অনলাইন কোর্স বিক্রি, স্টুডেন্ট ম্যানেজমেন্ট ও অটোমেটিক পেমেন্ট এক জায়গায়।",
    },
    defaultDescriptionEn: {
      type: String,
      default:
        "Launch your own branded online academy with custom domains, courses, student dashboards, and SSLCommerz/EPS payments.",
    },
    defaultKeywords: { type: [String], default: ["LMS Bangladesh", "Online Course Platform BD", "ShikhaiBD"] },
    allowIndexing: { type: Boolean, default: false },
    gtmId: { type: String, trim: true, default: "" },
    whatsappNumber: { type: String, trim: true, default: "" },
    supportEmail: { type: String, trim: true, default: "support@shikhaibd.com" },
    facebookUrl: { type: String, trim: true, default: "" },
    youtubeUrl: { type: String, trim: true, default: "" },
    linkedinUrl: { type: String, trim: true, default: "" },
    footerCopyright: {
      type: String,
      trim: true,
      default: "© 2026 ShikhaiBD. All rights reserved.",
    },
    smtpEnabled: { type: Boolean, default: false },
    smtpHost: { type: String, trim: true, default: "" },
    smtpPort: { type: Number, default: 587 },
    smtpSecure: { type: Boolean, default: false },
    smtpUser: { type: String, trim: true, default: "" },
    smtpPass: { type: String, select: false, default: "" },
    smtpFromName: { type: String, trim: true, default: "ShikhaiBD" },
    smtpFromEmail: { type: String, trim: true, default: "support@shikhaibd.com" },
  },
  { timestamps: true }
);

export const SiteSetting = model<ISiteSetting>("SiteSetting", siteSettingSchema);
