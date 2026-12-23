import { Schema, model, type Document } from "mongoose";

export interface ISiteSetting extends Document {
  key: string;
  siteName: string;
  logoUrl?: string;
  defaultTitleBn: string;
  defaultTitleEn: string;
  defaultDescriptionBn: string;
  defaultDescriptionEn: string;
  gtmId?: string;
  whatsappNumber?: string;
  supportEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingSchema = new Schema<ISiteSetting>(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    siteName: { type: String, required: true, default: "ShikhaiBD" },
    logoUrl: { type: String, trim: true },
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
      default: "নিজের সাবডোমেইন বা কাস্টম ডোমেইনে অনলাইন কোর্স বিক্রি, স্টুডেন্ট ম্যানেজমেন্ট ও অটোমেটিক পেমেন্ট এক জায়গায়।",
    },
    defaultDescriptionEn: {
      type: String,
      default: "Launch your own branded online academy with custom domains, courses, student dashboards, and SSLCommerz/EPS payments.",
    },
    gtmId: { type: String, trim: true },
    whatsappNumber: { type: String, trim: true },
    supportEmail: { type: String, trim: true, default: "support@shikhaibd.com" },
  },
  { timestamps: true }
);

export const SiteSetting = model<ISiteSetting>("SiteSetting", siteSettingSchema);
