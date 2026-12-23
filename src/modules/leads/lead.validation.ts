import { z } from "zod";

export const createLeadSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, "Name is required").max(80),
    phone: z.string().trim().min(8, "Valid phone number is required").max(25),
    email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
    institutionName: z.string().trim().max(120).optional(),
    institutionType: z
      .enum(["school", "madrasa", "coaching", "online_teacher", "other"])
      .optional()
      .default("coaching"),
    source: z
      .enum([
        "demo_form",
        "loss_calculator",
        "income_calculator",
        "coaching_score",
        "contact",
      ])
      .optional()
      .default("demo_form"),
    message: z.string().trim().max(1500).optional(),
  }),
});
