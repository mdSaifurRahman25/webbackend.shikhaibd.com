import { Router } from "express";
import { verifyWebAdmin } from "../../middlewares/adminAuth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { createLeadSchema } from "./lead.validation.js";
import { createLead, getLeads } from "./lead.controller.js";

const router = Router();

router.post("/", validateRequest(createLeadSchema), createLead);
router.get("/", verifyWebAdmin, getLeads);

export default router;
