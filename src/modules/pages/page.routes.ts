import { Router } from "express";
import { getPages } from "./page.controller.js";

const router = Router();

router.get("/", getPages);

export default router;