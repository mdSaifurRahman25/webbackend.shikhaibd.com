import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/apiResponse.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { NewsletterSubscriber } from "./newsletter.model.js";

const subscribeSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Please enter a valid email address"),
    name: z.string().trim().max(100).optional().default(""),
    locale: z.enum(["bn", "en"]).optional().default("bn"),
    source: z.string().trim().max(60).optional().default("footer"),
  }),
});

const router = Router();

router.post(
  "/subscribe",
  validateRequest(subscribeSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const email = String(req.body.email).toLowerCase().trim();
    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        await existing.save();
      }
      return sendResponse(res, {
        message: "You are already subscribed to ShikhaiBD updates!",
        data: { email, alreadySubscribed: true },
      });
    }

    const created = await NewsletterSubscriber.create({
      email,
      name: req.body.name || "",
      locale: req.body.locale || "bn",
      source: req.body.source || "footer",
      isActive: true,
    });

    return sendResponse(res, {
      statusCode: 201,
      message: "Subscribed successfully! Welcome to ShikhaiBD.",
      data: { _id: created._id, email: created.email },
    });
  })
);

export default router;
