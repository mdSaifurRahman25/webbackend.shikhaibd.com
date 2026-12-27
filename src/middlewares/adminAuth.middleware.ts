import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const ADMIN_COOKIE_NAME = "shikhaibd_web_admin";

export interface AdminTokenPayload {
  email: string;
  role: "founder_admin";
}

declare global {
  namespace Express {
    interface Request {
      adminUser?: AdminTokenPayload;
    }
  }
}

export const signAdminToken = (payload: AdminTokenPayload): string => {
  return jwt.sign(payload, env.ADMIN_JWT_SECRET, { expiresIn: "7d" });
};

export const verifyWebAdmin = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;
    const bearer =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : undefined;
    const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined;
    const token = bearer || cookieToken;

    if (!token) {
      throw new AppError("Admin authentication required", 401);
    }

    const decoded = jwt.verify(token, env.ADMIN_JWT_SECRET) as AdminTokenPayload;
    if (!decoded || decoded.role !== "founder_admin") {
      throw new AppError("Invalid admin session", 401);
    }

    req.adminUser = decoded;
    next();
  } catch {
    next(new AppError("Admin session expired or invalid. Please sign in.", 401));
  }
};

// Simple per-IP login rate limiter (max 10 attempts per 15 min)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export const adminLoginRateLimiter = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const now = Date.now();
  const forwarded = req.headers["x-forwarded-for"];
  const ip = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === "string"
      ? forwarded.split(",")[0]
      : req.ip || "unknown";
  const key = String(ip).trim();

  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    next();
    return;
  }

  if (entry.count >= 10) {
    res.status(429).json({
      success: false,
      message: "Too many login attempts. Please wait 15 minutes and try again.",
    });
    return;
  }

  entry.count += 1;
  next();
};
