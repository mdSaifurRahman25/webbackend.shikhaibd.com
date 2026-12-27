import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { SiteSetting } from "../modules/settings/siteSetting.model.js";
import { AppError } from "./AppError.js";

interface ResolvedSmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

const resolveSmtpConfig = async (): Promise<ResolvedSmtpConfig> => {
  const settings = await SiteSetting.findOne({ key: "global" })
    .select("+smtpPass")
    .lean();

  if (settings?.smtpEnabled && settings.smtpHost && settings.smtpUser && settings.smtpPass) {
    const port = Number(settings.smtpPort) || 587;
    const fromName = settings.smtpFromName || settings.siteName || "ShikhaiBD";
    const fromEmail = settings.smtpFromEmail || settings.smtpUser;
    return {
      host: settings.smtpHost,
      port,
      secure: Boolean(settings.smtpSecure) || port === 465,
      user: settings.smtpUser,
      pass: settings.smtpPass,
      from: `${fromName} <${fromEmail}>`,
    };
  }

  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    return {
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
      from: env.SMTP_FROM,
    };
  }

  throw new AppError(
    "SMTP email server is not configured yet. Please configure SMTP settings in Site Settings first.",
    400
  );
};

export const sendWebsiteEmail = async (params: {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}): Promise<void> => {
  const cfg = await resolveSmtpConfig();
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  await transporter.sendMail({
    from: cfg.from,
    to: params.to,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });
};
