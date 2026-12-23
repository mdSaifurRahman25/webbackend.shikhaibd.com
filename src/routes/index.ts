import { Router } from "express";
import blogRoutes from "../modules/blog/blog.routes.js";
import pageRoutes from "../modules/pages/page.routes.js";
import leadRoutes from "../modules/leads/lead.routes.js";

const router = Router();

router.use("/blog", blogRoutes);
router.use("/pages", pageRoutes);
router.use("/leads", leadRoutes);

export default router;
