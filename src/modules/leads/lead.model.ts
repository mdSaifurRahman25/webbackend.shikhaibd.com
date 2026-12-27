import { Schema, model, type Document } from "mongoose";
import type { InstitutionType, LeadStatus } from "../../types/common.types.js";

export interface ILead extends Document {
  name: string;
  phone: string;
  email?: string;
  institutionName?: string;
  institutionType: InstitutionType;
  source: "demo_form" | "loss_calculator" | "income_calculator" | "coaching_score" | "contact";
  message?: string;
  status: LeadStatus;
  replies?: Array<{ message: string; sentAt: Date; sentBy: string }>;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    institutionName: { type: String, trim: true },
    institutionType: {
      type: String,
      enum: ["school", "madrasa", "coaching", "online_teacher", "other"],
      default: "coaching",
    },
    source: {
      type: String,
      enum: [
        "demo_form",
        "loss_calculator",
        "income_calculator",
        "coaching_score",
        "contact",
      ],
      default: "demo_form",
      index: true,
    },
    message: { type: String, trim: true },
    status: {
      type: String,
      enum: ["new", "contacted", "demo_scheduled", "converted"],
      default: "new",
      index: true,
    },
    replies: {
      type: [
        {
          message: { type: String, required: true },
          sentAt: { type: Date, default: Date.now },
          sentBy: { type: String, default: "Admin" },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export const Lead = model<ILead>("Lead", leadSchema);
