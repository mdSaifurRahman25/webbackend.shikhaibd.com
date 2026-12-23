import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/apiResponse.js";
import { Lead } from "./lead.model.js";

export const createLead = asyncHandler(async (req: Request, res: Response) => {
  const lead = await Lead.create(req.body);
  sendResponse(res, {
    statusCode: 201,
    message: "Demo request submitted successfully. We will contact you shortly.",
    data: lead,
  });
});

export const getLeads = asyncHandler(async (_req: Request, res: Response) => {
  const leads = await Lead.find().sort({ createdAt: -1 }).limit(100).lean();
  sendResponse(res, {
    statusCode: 200,
    message: "Leads fetched successfully",
    data: leads,
  });
});
