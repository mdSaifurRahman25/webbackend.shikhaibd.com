import "dotenv/config";

const parseCsv = (value: string | undefined, fallback: string[]): string[] => {
  if (!value) return fallback;
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_PROD: process.env.NODE_ENV === "production",
  PORT: Number(process.env.PORT) || 5001,
  MONGO_URI: process.env.MONGO_URI || "",
  MONGO_DB_NAME: process.env.MONGO_DB_NAME || "shikhaibd_web",

  SITE_URL: (process.env.SITE_URL || "https://shikhaibd.com").replace(/\/+$/, ""),
  INDEXNOW_KEY: process.env.INDEXNOW_KEY || "",

  // Founder CMS Admin Portal Credentials (configured in .env / Coolify)
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || "admin@shikhaibd.com").toLowerCase().trim(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "",
  ADMIN_JWT_SECRET:
    process.env.ADMIN_JWT_SECRET ||
    process.env.JWT_SECRET ||
    "shikhaibd-web-admin-dev-secret-change-in-prod",
  ADMIN_SECRET_ROUTE: (process.env.ADMIN_SECRET_ROUTE || "md-saifur-rahman")
    .replace(/^\/+|\/+$/g, ""),

  // Cloudflare R2 Storage (media.shikhaibd.com)
  R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID || "",
  R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID || "",
  R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY || "",
  R2_BUCKET_NAME: process.env.R2_BUCKET_NAME || "shikhaibd-media",
  R2_PUBLIC_URL: (process.env.R2_PUBLIC_URL || "https://media.shikhaibd.com").replace(/\/+$/, ""),

  // Default fallback SMTP (can be overridden from Admin -> Site Settings)
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  SMTP_FROM: process.env.SMTP_FROM || "ShikhaiBD <support@shikhaibd.com>",

  CORS_ORIGINS: parseCsv(process.env.CORS_ORIGINS, [
    "http://localhost:3000",
    "http://localhost:3001",
    "https://shikhaibd.com",
    "https://www.shikhaibd.com",
    "https://app.shikhaibd.com",
  ]),
} as const;
