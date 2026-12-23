import { Schema, model, type Document } from "mongoose";
import type {
  BlogBlock,
  BlogCategory,
  BlogFaqItem,
  SupportedLocale,
} from "../../types/common.types.js";

export interface IBlogSection {
  heading: string;
  blocks: BlogBlock[];
}

export interface IBlogPost extends Document {
  tenantSlug: string;
  title: string;
  slug: string;
  locale: SupportedLocale;
  category: BlogCategory;
  excerpt: string;
  primaryKeyword: string;
  authorSlug: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  readingTimeMinutes: number;
  sections: IBlogSection[];
  faqs: BlogFaqItem[];
  isPublished: boolean;
  noIndex: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const blogFaqSchema = new Schema<BlogFaqItem>(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const blogBlockSchema = new Schema<BlogBlock>(
  {
    type: {
      type: String,
      enum: ["paragraph", "list", "table", "callout", "checklist", "stat_cards"],
      required: true,
    },
    text: { type: String },
    ordered: { type: Boolean },
    items: { type: [String] },
    caption: { type: String },
    headers: { type: [String] },
    rows: { type: [[String]] },
  },
  { _id: false }
);

const blogSectionSchema = new Schema<IBlogSection>(
  {
    heading: { type: String, required: true, trim: true },
    blocks: { type: [blogBlockSchema], default: [] },
  },
  { _id: false }
);

const blogPostSchema = new Schema<IBlogPost>(
  {
    tenantSlug: {
      type: String,
      required: true,
      default: "default",
      lowercase: true,
      trim: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    locale: { type: String, enum: ["bn", "en"], default: "bn", index: true },
    category: {
      type: String,
      enum: ["guides", "comparisons", "case-studies", "tutorials"],
      default: "guides",
      index: true,
    },
    excerpt: { type: String, required: true, trim: true },
    primaryKeyword: { type: String, required: true, trim: true },
    authorSlug: { type: String, required: true, default: "md-saifur-rahman" },
    featuredImage: { type: String, trim: true },
    featuredImageAlt: { type: String, trim: true },
    readingTimeMinutes: { type: Number, default: 6, min: 1 },
    sections: { type: [blogSectionSchema], default: [] },
    faqs: { type: [blogFaqSchema], default: [] },
    isPublished: { type: Boolean, default: false, index: true },
    noIndex: { type: Boolean, default: false },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

blogPostSchema.index({ tenantSlug: 1, locale: 1, slug: 1 }, { unique: true });

export const BlogPost = model<IBlogPost>("BlogPost", blogPostSchema);
