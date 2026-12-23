import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/apiResponse.js";
import * as blogService from "./blog.service.js";

export const listPosts = asyncHandler(async (req: Request, res: Response) => {
  const { locale, category, tenantSlug, q, page, limit } = req.query;
  const result = await blogService.listPublishedPosts({
    locale: locale === "bn" || locale === "en" ? locale : undefined,
    category: typeof category === "string" ? category : undefined,
    tenantSlug: typeof tenantSlug === "string" ? tenantSlug : "default",
    q: typeof q === "string" ? q : undefined,
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 12,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Blog posts fetched successfully",
    data: result.posts,
    meta: result.meta,
  });
});

export const getSinglePost = asyncHandler(async (req: Request, res: Response) => {
  const locale =
    req.query.locale === "bn" || req.query.locale === "en"
      ? req.query.locale
      : undefined;
  const tenantSlug =
    typeof req.query.tenantSlug === "string" ? req.query.tenantSlug : "default";

  const post = await blogService.getPostBySlug(
    String(req.params.slug || ""),
    locale,
    tenantSlug
  );

  return sendResponse(res, {
    statusCode: 200,
    message: "Blog article fetched successfully",
    data: post,
  });
});

export const createPost = asyncHandler(async (req: Request, res: Response) => {
  const post = await blogService.createBlogPost(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: "Blog post created successfully",
    data: post,
  });
});

export const updatePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await blogService.updateBlogPost(String(req.params.id), req.body);
  return sendResponse(res, {
    statusCode: 200,
    message: "Blog post updated successfully",
    data: post,
  });
});

export const deletePost = asyncHandler(async (req: Request, res: Response) => {
  const result = await blogService.deleteBlogPost(String(req.params.id));
  return sendResponse(res, {
    statusCode: 200,
    message: "Blog post deleted successfully",
    data: result,
  });
});
