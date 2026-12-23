import { BlogPost, type IBlogPost } from "./blog.model.js";
import { AppError } from "../../utils/AppError.js";

export interface ListBlogParams {
  locale?: "bn" | "en";
  category?: string;
  tenantSlug?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export const listPublishedPosts = async (params: ListBlogParams) => {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isPublished: true,
    tenantSlug: (params.tenantSlug || "default").toLowerCase().trim(),
  };

  if (params.locale) filter.locale = params.locale;
  if (params.category && params.category !== "all") {
    filter.category = params.category;
  }
  if (params.q && params.q.trim()) {
    const regex = new RegExp(
      params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ title: regex }, { excerpt: regex }, { primaryKeyword: regex }];
  }

  const [posts, total] = await Promise.all([
    BlogPost.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    BlogPost.countDocuments(filter),
  ]);

  return {
    posts,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getPostBySlug = async (
  slug: string,
  locale?: "bn" | "en",
  tenantSlug = "default"
) => {
  const filter: Record<string, unknown> = {
    slug: slug.toLowerCase().trim(),
    tenantSlug: tenantSlug.toLowerCase().trim(),
    isPublished: true,
  };
  if (locale) filter.locale = locale;

  const post = await BlogPost.findOne(filter).lean();
  if (!post) {
    throw new AppError("Blog article not found", 404);
  }
  return post;
};

export const createBlogPost = async (payload: Partial<IBlogPost>) => {
  return BlogPost.create({
    ...payload,
    publishedAt: payload.isPublished ? new Date() : undefined,
  });
};

export const updateBlogPost = async (
  id: string,
  payload: Partial<IBlogPost>
) => {
  const post = await BlogPost.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  ).lean();

  if (!post) {
    throw new AppError("Blog article not found", 404);
  }
  return post;
};

export const deleteBlogPost = async (id: string) => {
  const deleted = await BlogPost.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new AppError("Blog article not found", 404);
  }
  return { id };
};
