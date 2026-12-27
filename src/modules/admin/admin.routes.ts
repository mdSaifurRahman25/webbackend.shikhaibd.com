import { Router } from "express";
import multer from "multer";
import {
  adminLoginRateLimiter,
  verifyWebAdmin,
} from "../../middlewares/adminAuth.middleware.js";
import { AppError } from "../../utils/AppError.js";
import * as adminController from "./admin.controller.js";

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      cb(new AppError("Only JPG, PNG, WebP, AVIF, or ICO images are allowed", 400));
      return;
    }
    cb(null, true);
  },
});

const router = Router();

// Auth endpoints
router.post("/login", adminLoginRateLimiter, adminController.loginAdmin);
router.post("/logout", adminController.logoutAdmin);

// All routes below require valid Founder Admin JWT
router.use(verifyWebAdmin);

router.get("/session", adminController.getAdminSession);
router.get("/overview", adminController.getAdminOverview);
router.post("/indexnow", adminController.triggerIndexNow);

// Blog Posts
router.get("/posts", adminController.listAdminPosts);
router.post("/posts", adminController.createAdminPost);
router.patch("/posts/:id", adminController.updateAdminPost);
router.delete("/posts/:id", adminController.deleteAdminPost);

// Docs Guides
router.get("/docs", adminController.listAdminDocs);
router.post("/docs", adminController.createAdminDoc);
router.patch("/docs/:id", adminController.updateAdminDoc);
router.delete("/docs/:id", adminController.deleteAdminDoc);

// Newsletter
router.get("/newsletter", adminController.listAdminNewsletter);
router.delete("/newsletter/:id", adminController.deleteAdminNewsletter);
router.post("/newsletter/send", adminController.sendAdminNewsletter);

// Contacts & Demo Leads Inbox
router.get("/leads", adminController.listAdminLeads);
router.patch("/leads/:id/status", adminController.updateAdminLeadStatus);
router.post("/leads/:id/reply", adminController.replyAdminLead);

// Site Settings & SMTP
router.get("/settings", adminController.getAdminSettings);
router.patch("/settings", adminController.updateAdminSettings);
router.post("/settings/test-smtp", adminController.testAdminSmtp);

// Media Upload (media.shikhaibd.com)
router.post("/upload", upload.single("file"), adminController.uploadAdminImage);

export default router;
