import { Router } from "express";
import adminRoutes from "../modules/admin/admin.routes.js";
import blogRoutes from "../modules/blog/blog.routes.js";
import docRoutes from "../modules/docs/doc.routes.js";
import leadRoutes from "../modules/leads/lead.routes.js";
import newsletterRoutes from "../modules/newsletter/newsletter.routes.js";
import pageRoutes from "../modules/pages/page.routes.js";

const router = Router();

router.use("/admin", adminRoutes);
router.use("/blog", blogRoutes);
router.use("/docs", docRoutes);
router.use("/leads", leadRoutes);
router.use("/newsletter", newsletterRoutes);
router.use("/pages", pageRoutes);

export default router;
