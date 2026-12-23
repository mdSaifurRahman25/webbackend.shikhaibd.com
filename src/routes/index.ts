import { Router } from "express";
import pageRoutes from "../modules/pages/page.routes.js";
import leadRoutes from "../modules/leads/lead.routes.js";

const router = Router();

router.use("/pages", pageRoutes);
router.use("/leads", leadRoutes);

export default router;
