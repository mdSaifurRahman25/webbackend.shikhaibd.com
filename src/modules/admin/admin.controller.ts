import crypto from "node:crypto";
import type { Request, Response } from "express";
import mongoose from "mongoose";
import { env } from "../../config/env.js";
import {
  ADMIN_COOKIE_NAME,
  signAdminToken,
} from "../../middlewares/adminAuth.middleware.js";
import { AppError } from "../../utils/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/apiResponse.js";
import { sendWebsiteEmail } from "../../utils/mailer.js";
import { uploadWebMediaImage } from "../../utils/r2Upload.js";
import { BlogPost } from "../blog/blog.model.js";
import { DocArticle } from "../docs/doc.model.js";
import { Lead } from "../leads/lead.model.js";
import { NewsletterSubscriber } from "../newsletter/newsletter.model.js";
import { SiteSetting } from "../settings/siteSetting.model.js";

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80) || `item-${Date.now()}`;

const assertObjectId = (id: string, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
};

const timingSafeEqualString = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// ---------------------------------------------------------------------------
// 1. ADMIN AUTH (LOGIN / LOGOUT / SESSION)
// ---------------------------------------------------------------------------
export const loginAdmin = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.body?.email || "").toLowerCase().trim();
  const password = String(req.body?.password || "");

  if (!env.ADMIN_PASSWORD) {
    throw new AppError(
      "ADMIN_PASSWORD is not configured in webbackend environment variables.",
      500
    );
  }

  const emailMatch = email === env.ADMIN_EMAIL;
  const passMatch = timingSafeEqualString(password, env.ADMIN_PASSWORD);

  if (!emailMatch || !passMatch) {
    throw new AppError("Invalid admin email or password", 401);
  }

  const token = signAdminToken({ email, role: "founder_admin" });
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.IS_PROD,
    sameSite: env.IS_PROD ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });

  sendResponse(res, {
    message: "Signed in to ShikhaiBD Web CMS",
    data: {
      token,
      user: { email, role: "founder_admin" },
    },
  });
});

export const logoutAdmin = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    secure: env.IS_PROD,
    sameSite: env.IS_PROD ? "none" : "lax",
    path: "/",
  });
  sendResponse(res, { message: "Signed out successfully" });
});

export const getAdminSession = asyncHandler(async (req: Request, res: Response) => {
  sendResponse(res, {
    message: "Active admin session",
    data: { user: req.adminUser },
  });
});

// ---------------------------------------------------------------------------
// 2. DASHBOARD OVERVIEW + INDEXNOW PING
// ---------------------------------------------------------------------------
export const getAdminOverview = asyncHandler(async (_req: Request, res: Response) => {
  const [
    totalPosts,
    publishedPosts,
    draftPosts,
    scheduledPosts,
    totalDocs,
    publishedDocs,
    totalSubscribers,
    totalLeads,
    newLeads,
    recentLeads,
  ] = await Promise.all([
    BlogPost.countDocuments(),
    BlogPost.countDocuments({ $or: [{ status: "published" }, { isPublished: true }] }),
    BlogPost.countDocuments({ status: "draft" }),
    BlogPost.countDocuments({ status: "scheduled" }),
    DocArticle.countDocuments(),
    DocArticle.countDocuments({ $or: [{ status: "published" }, { isPublished: true }] }),
    NewsletterSubscriber.countDocuments({ isActive: true }),
    Lead.countDocuments(),
    Lead.countDocuments({ status: "new" }),
    Lead.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  sendResponse(res, {
    message: "Overview fetched",
    data: {
      stats: {
        totalPosts,
        publishedPosts,
        draftPosts,
        scheduledPosts,
        totalDocs,
        publishedDocs,
        totalSubscribers,
        totalLeads,
        newLeads,
      },
      recentLeads,
    },
  });
});

export const triggerIndexNow = asyncHandler(async (req: Request, res: Response) => {
  const urls = Array.isArray(req.body?.urls)
    ? req.body.urls.map(String).filter(Boolean)
    : [`${env.SITE_URL}/`, `${env.SITE_URL}/blog`, `${env.SITE_URL}/docs`];

  if (!env.INDEXNOW_KEY) {
    return sendResponse(res, {
      message: "IndexNow key not set in env — URLs queued locally.",
      data: { submitted: false, urls },
    });
  }

  const host = new URL(env.SITE_URL).host;
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      host,
      key: env.INDEXNOW_KEY,
      keyLocation: `${env.SITE_URL}/${env.INDEXNOW_KEY}.txt`,
      urlList: urls,
    }),
  });

  return sendResponse(res, {
    message: response.ok
      ? `Submitted ${urls.length} URL(s) to IndexNow!`
      : `IndexNow returned HTTP ${response.status}`,
    data: { submitted: response.ok, status: response.status, urls },
  });
});

// ---------------------------------------------------------------------------
// 3. BLOG POSTS CRUD (DRAFT / SCHEDULED / PUBLISHED)
// ---------------------------------------------------------------------------
export const listAdminPosts = asyncHandler(async (_req: Request, res: Response) => {
  const posts = await BlogPost.find().sort({ updatedAt: -1 }).lean();
  sendResponse(res, { message: "Posts fetched", data: posts });
});

export const createAdminPost = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  if (title.length < 3) throw new AppError("Post title is required", 400);

  const locale = body.locale === "en" ? "en" : "bn";
  const slug = body.slug ? slugify(String(body.slug)) : slugify(title);
  const status: "draft" | "scheduled" | "published" =
    body.status === "published" || body.status === "scheduled"
      ? body.status
      : "draft";
  const isPublished = status === "published";
  const scheduledAt =
    status === "scheduled" && body.scheduledAt ? new Date(body.scheduledAt) : null;

  const created = await BlogPost.create({
    tenantSlug: "default",
    title,
    slug,
    locale,
    category: body.category || "guides",
    excerpt: String(body.excerpt || title).trim(),
    primaryKeyword: String(body.primaryKeyword || title).trim(),
    authorSlug: String(body.authorSlug || "md-saifur-rahman").trim(),
    featuredImage: String(body.featuredImage || "").trim(),
    featuredImageAlt: String(body.featuredImageAlt || title).trim(),
    readingTimeMinutes: Math.max(1, Number(body.readingTimeMinutes) || 5),
    sections: Array.isArray(body.sections) ? body.sections : [],
    faqs: Array.isArray(body.faqs) ? body.faqs : [],
    status,
    isPublished,
    noIndex: Boolean(body.noIndex),
    scheduledAt,
    publishedAt: isPublished ? new Date() : null,
  });

  sendResponse(res, {
    statusCode: 201,
    message:
      status === "published"
        ? "Blog post published!"
        : status === "scheduled"
          ? "Blog post scheduled!"
          : "Draft saved!",
    data: created,
  });
});

export const updateAdminPost = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  assertObjectId(id, "post ID");
  const body = { ...(req.body || {}) };
  if (body.slug) body.slug = slugify(String(body.slug));

  if (body.status === "published") {
    body.isPublished = true;
    body.scheduledAt = null;
    if (!body.publishedAt) body.publishedAt = new Date();
  } else if (body.status === "scheduled") {
    body.isPublished = false;
    body.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : new Date();
  } else if (body.status === "draft") {
    body.isPublished = false;
    body.scheduledAt = null;
  }

  const updated = await BlogPost.findByIdAndUpdate(
    id,
    { $set: body },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) throw new AppError("Post not found", 404);

  sendResponse(res, { message: "Post updated successfully", data: updated });
});

export const deleteAdminPost = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  assertObjectId(id, "post ID");
  const deleted = await BlogPost.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError("Post not found", 404);
  sendResponse(res, { message: "Post deleted", data: { deletedId: id } });
});

// ---------------------------------------------------------------------------
// 4. DOCS GUIDES CRUD (DRAFT / SCHEDULED / PUBLISHED)
// ---------------------------------------------------------------------------
export const listAdminDocs = asyncHandler(async (_req: Request, res: Response) => {
  const docs = await DocArticle.find().sort({ order: 1, updatedAt: -1 }).lean();
  sendResponse(res, { message: "Docs fetched", data: docs });
});

export const createAdminDoc = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  if (title.length < 3 || content.length < 10) {
    throw new AppError("Doc title and content are required", 400);
  }

  const status: "draft" | "scheduled" | "published" =
    body.status === "published" || body.status === "scheduled"
      ? body.status
      : "draft";
  const isPublished = status === "published";

  const created = await DocArticle.create({
    title,
    slug: body.slug ? slugify(String(body.slug)) : slugify(title),
    locale: body.locale === "en" ? "en" : "bn",
    category: String(body.category || "Getting Started").trim(),
    summary: String(body.summary || "").trim(),
    content,
    order: Number(body.order) || 0,
    featuredImage: String(body.featuredImage || "").trim(),
    status,
    isPublished,
    scheduledAt:
      status === "scheduled" && body.scheduledAt ? new Date(body.scheduledAt) : null,
    publishedAt: isPublished ? new Date() : null,
  });

  sendResponse(res, {
    statusCode: 201,
    message: "Documentation guide saved!",
    data: created,
  });
});

export const updateAdminDoc = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  assertObjectId(id, "doc ID");
  const body = { ...(req.body || {}) };
  if (body.slug) body.slug = slugify(String(body.slug));

  if (body.status === "published") {
    body.isPublished = true;
    body.scheduledAt = null;
    if (!body.publishedAt) body.publishedAt = new Date();
  } else if (body.status === "scheduled") {
    body.isPublished = false;
    body.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : new Date();
  } else if (body.status === "draft") {
    body.isPublished = false;
    body.scheduledAt = null;
  }

  const updated = await DocArticle.findByIdAndUpdate(
    id,
    { $set: body },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) throw new AppError("Doc guide not found", 404);
  sendResponse(res, { message: "Documentation guide updated", data: updated });
});

export const deleteAdminDoc = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  assertObjectId(id, "doc ID");
  const deleted = await DocArticle.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError("Doc guide not found", 404);
  sendResponse(res, { message: "Documentation guide deleted", data: { deletedId: id } });
});

// ---------------------------------------------------------------------------
// 5. NEWSLETTER SUBSCRIBERS + SMTP BROADCAST
// ---------------------------------------------------------------------------
export const listAdminNewsletter = asyncHandler(async (_req: Request, res: Response) => {
  const subscribers = await NewsletterSubscriber.find()
    .sort({ createdAt: -1 })
    .lean();
  sendResponse(res, { message: "Subscribers fetched", data: subscribers });
});

export const deleteAdminNewsletter = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  assertObjectId(id, "subscriber ID");
  await NewsletterSubscriber.findByIdAndDelete(id);
  sendResponse(res, { message: "Subscriber removed", data: { deletedId: id } });
});

export const sendAdminNewsletter = asyncHandler(async (req: Request, res: Response) => {
  const subject = String(req.body?.subject || "").trim();
  const message = String(req.body?.message || "").trim();
  if (subject.length < 3 || message.length < 10) {
    throw new AppError("Subject and message are required", 400);
  }

  const subscribers = await NewsletterSubscriber.find({ isActive: true })
    .select("email")
    .lean();
  const emails = subscribers.map((s) => s.email).filter(Boolean);
  if (emails.length === 0) {
    throw new AppError("No active newsletter subscribers found", 400);
  }

  await sendWebsiteEmail({
    to: emails,
    subject,
    text: message,
    html: `<div style="font-family:sans-serif;line-height:1.6;color:#111827">${message.replace(/\n/g, "<br/>")}</div>`,
  });

  sendResponse(res, {
    message: `Newsletter sent to ${emails.length} subscriber(s)!`,
    data: { sentCount: emails.length },
  });
});

// ---------------------------------------------------------------------------
// 6. CONTACT & DEMO LEADS INBOX + SMTP REPLY
// ---------------------------------------------------------------------------
export const listAdminLeads = asyncHandler(async (_req: Request, res: Response) => {
  const leads = await Lead.find().sort({ createdAt: -1 }).lean();
  sendResponse(res, { message: "Leads fetched", data: leads });
});

export const updateAdminLeadStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  assertObjectId(id, "lead ID");
  const status = String(req.body?.status || "contacted");
  const updated = await Lead.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true }
  ).lean();
  if (!updated) throw new AppError("Lead not found", 404);
  sendResponse(res, { message: "Lead status updated", data: updated });
});

export const replyAdminLead = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  assertObjectId(id, "lead ID");
  const message = String(req.body?.message || "").trim();
  if (message.length < 3) {
    throw new AppError("Reply message is required", 400);
  }

  const lead = await Lead.findById(id);
  if (!lead) throw new AppError("Lead not found", 404);
  if (!lead.email) {
    throw new AppError("This lead does not have an email address on file", 400);
  }

  await sendWebsiteEmail({
    to: lead.email,
    subject: `Re: Your inquiry at ShikhaiBD`,
    text: message,
    html: `<div style="font-family:sans-serif;line-height:1.6;color:#111827"><p>Hi ${lead.name},</p><p>${message.replace(/\n/g, "<br/>")}</p><p>Best regards,<br/><strong>ShikhaiBD Team</strong></p></div>`,
  });

  lead.replies = lead.replies || [];
  lead.replies.push({
    message,
    sentAt: new Date(),
    sentBy: req.adminUser?.email || "Founder",
  });
  if (lead.status === "new") lead.status = "contacted";
  await lead.save();

  sendResponse(res, { message: "Reply email sent via SMTP!", data: lead });
});

// ---------------------------------------------------------------------------
// 7. SITE SETTINGS, CUSTOM SMTP & IMAGE UPLOAD
// ---------------------------------------------------------------------------
export const getAdminSettings = asyncHandler(async (_req: Request, res: Response) => {
  let settings = await SiteSetting.findOne({ key: "global" }).lean();
  if (!settings) {
    const created = await SiteSetting.create({ key: "global" });
    settings = created.toObject();
  }
  sendResponse(res, { message: "Site settings fetched", data: settings });
});

export const updateAdminSettings = asyncHandler(async (req: Request, res: Response) => {
  const body = { ...(req.body || {}) };
  delete body.key;
  if (!body.smtpPass || String(body.smtpPass).trim() === "") {
    delete body.smtpPass;
  }

  const updated = await SiteSetting.findOneAndUpdate(
    { key: "global" },
    { $set: body },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  sendResponse(res, { message: "Site settings saved!", data: updated });
});

export const testAdminSmtp = asyncHandler(async (req: Request, res: Response) => {
  const to = String(req.body?.to || env.ADMIN_EMAIL).trim();
  await sendWebsiteEmail({
    to,
    subject: "ShikhaiBD Web CMS — SMTP Test Email",
    text: "Your ShikhaiBD Website SMTP server is configured and working properly!",
    html: "<p><strong>Success!</strong> Your ShikhaiBD Website SMTP server is configured and working properly.</p>",
  });
  sendResponse(res, { message: `Test email sent to ${to}!` });
});

export const uploadAdminImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file || !req.file.buffer) {
    throw new AppError("Please select an image file to upload", 400);
  }
  const uploaded = await uploadWebMediaImage(
    req.file.buffer,
    req.file.mimetype,
    "web-cms"
  );
  sendResponse(res, {
    statusCode: 201,
    message: "Image uploaded to media.shikhaibd.com",
    data: uploaded,
  });
});
