import { Schema, model, Document } from "mongoose";

export interface IPage extends Document {
  tenantSlug: string;
  slug: string;
  title: string;
  content: string;
  isPublished: boolean;
}

const pageSchema = new Schema<IPage>(
  {
    tenantSlug: { type: String, required: true, index: true },
    slug: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

pageSchema.index({ tenantSlug: 1, slug: 1 }, { unique: true });

export const Page = model<IPage>("Page", pageSchema);