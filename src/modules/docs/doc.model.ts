import { Schema, model, type Document } from "mongoose";
import type { SupportedLocale } from "../../types/common.types.js";

export type PublishStatus = "draft" | "scheduled" | "published";

export interface IDocArticle extends Document {
  title: string;
  slug: string;
  locale: SupportedLocale;
  category: string;
  summary: string;
  content: string;
  order: number;
  featuredImage?: string;
  status: PublishStatus;
  isPublished: boolean;
  scheduledAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const docArticleSchema = new Schema<IDocArticle>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    locale: { type: String, enum: ["bn", "en"], default: "bn", index: true },
    category: { type: String, trim: true, default: "Getting Started", index: true },
    summary: { type: String, trim: true, default: "", maxlength: 400 },
    content: { type: String, required: true },
    order: { type: Number, default: 0 },
    featuredImage: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["draft", "scheduled", "published"],
      default: "published",
      index: true,
    },
    isPublished: { type: Boolean, default: true, index: true },
    scheduledAt: { type: Date, default: null },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

docArticleSchema.index({ locale: 1, slug: 1 }, { unique: true });

export const DocArticle = model<IDocArticle>("DocArticle", docArticleSchema);
