import { Router, type Request, type Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/apiResponse.js";
import { AppError } from "../../utils/AppError.js";
import { DocArticle } from "./doc.model.js";

const router = Router();

const buildPublishedFilter = (locale?: string) => {
  const now = new Date();
  const filter: Record<string, unknown> = {
    $or: [
      { status: "published" },
      { isPublished: true, status: { $ne: "draft" } },
      { status: "scheduled", scheduledAt: { $lte: now } },
    ],
  };
  if (locale === "bn" || locale === "en") {
    filter.locale = locale;
  }
  return filter;
};

router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const locale = typeof req.query.locale === "string" ? req.query.locale : undefined;
    const docs = await DocArticle.find(buildPublishedFilter(locale))
      .sort({ order: 1, createdAt: -1 })
      .lean();
    sendResponse(res, { message: "Documentation fetched", data: docs });
  })
);

router.get(
  "/:slug",
  asyncHandler(async (req: Request, res: Response) => {
    const slug = String(req.params.slug || "").toLowerCase().trim();
    const locale = typeof req.query.locale === "string" ? req.query.locale : undefined;
    const doc = await DocArticle.findOne({
      slug,
      ...buildPublishedFilter(locale),
    }).lean();
    if (!doc) {
      throw new AppError("Documentation guide not found", 404);
    }
    sendResponse(res, { message: "Documentation guide fetched", data: doc });
  })
);

export default router;
