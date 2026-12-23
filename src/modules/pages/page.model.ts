import { Schema, model, type Document } from "mongoose";
import type { SupportedLocale } from "../../types/common.types.js";

export interface IPage extends Document {
  tenantSlug: string;
  locale: SupportedLocale;
  slug: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  content: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const pageSchema = new Schema<IPage>(
  {
    tenantSlug: { type: String, required: true, default: "default", index: true },
    locale: { type: String, enum: ["bn", "en"], default: "bn", index: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
    content: { type: String, default: "" },
    isPublished: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

pageSchema.index({ tenantSlug: 1, locale: 1, slug: 1 }, { unique: true });

export const Page = model<IPage>("Page", pageSchema);
