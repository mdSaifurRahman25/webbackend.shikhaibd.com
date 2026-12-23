import { Router } from "express";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { createLeadSchema } from "./lead.validation.js";
import { createLead, getLeads } from "./lead.controller.js";

const router = Router();

router.post("/", validateRequest(createLeadSchema), createLead);
router.get("/", getLeads);

export default router;
