import { z } from "zod";

const blogBlockSchema = z.object({
  type: z.enum(["paragraph", "list", "table", "callout", "checklist", "stat_cards"]),
  text: z.string().optional(),
  ordered: z.boolean().optional(),
  items: z.array(z.string()).optional(),
  caption: z.string().optional(),
  headers: z.array(z.string()).optional(),
  rows: z.array(z.array(z.string())).optional(),
});

const blogSectionSchema = z.object({
  heading: z.string().trim().min(2),
  blocks: z.array(blogBlockSchema).default([]),
});

export const createBlogPostSchema = z.object({
  body: z.object({
    tenantSlug: z.string().trim().toLowerCase().default("default"),
    title: z.string().trim().min(5).max(200),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
    locale: z.enum(["bn", "en"]).default("bn"),
    category: z
      .enum(["guides", "comparisons", "case-studies", "tutorials"])
      .default("guides"),
    excerpt: z.string().trim().min(10).max(500),
    primaryKeyword: z.string().trim().min(2).max(120),
    authorSlug: z
      .enum(["md-saifur-rahman", "bonhishikha-majumder"])
      .default("md-saifur-rahman"),
    featuredImage: z.string().trim().optional(),
    featuredImageAlt: z.string().trim().optional(),
    readingTimeMinutes: z.number().int().min(1).max(60).default(6),
    sections: z.array(blogSectionSchema).default([]),
    faqs: z
      .array(
        z.object({
          question: z.string().trim().min(4),
          answer: z.string().trim().min(4),
        })
      )
      .default([]),
    isPublished: z.boolean().default(true),
  }),
});

export const updateBlogPostSchema = z.object({
  body: createBlogPostSchema.shape.body.partial(),
});
