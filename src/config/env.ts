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

  CORS_ORIGINS: parseCsv(process.env.CORS_ORIGINS, [
    "http://localhost:3000",
    "http://localhost:3001",
    "https://shikhaibd.com",
    "https://www.shikhaibd.com",
    "https://app.shikhaibd.com",
  ]),
} as const;
