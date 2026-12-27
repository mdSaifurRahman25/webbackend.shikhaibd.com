import { Schema, model, type Document } from "mongoose";
import type { SupportedLocale } from "../../types/common.types.js";

export interface INewsletterSubscriber extends Document {
  email: string;
  name?: string;
  locale: SupportedLocale;
  source: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const newsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, trim: true, default: "" },
    locale: { type: String, enum: ["bn", "en"], default: "bn" },
    source: { type: String, trim: true, default: "footer" },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const NewsletterSubscriber = model<INewsletterSubscriber>(
  "NewsletterSubscriber",
  newsletterSubscriberSchema
);
