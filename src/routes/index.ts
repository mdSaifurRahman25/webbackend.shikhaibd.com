import { Router } from "express";
import pageRoutes from "../modules/pages/page.routes.js";

const router = Router();

router.use("/pages", pageRoutes);

export default router;