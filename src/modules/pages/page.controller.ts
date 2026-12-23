import { Request, Response, NextFunction } from "express";
import { Page } from "./page.model.js";

export const getPages = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tenantSlug = String(req.query.tenant || "default");
    const pages = await Page.find({ tenantSlug }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, data: pages });
  } catch (error) {
    next(error);
  }
};