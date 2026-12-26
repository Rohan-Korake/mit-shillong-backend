import nodemailer from "nodemailer";
import { Resend } from "resend";

const EMAIL_FROM =
  process.env.EMAIL_FROM || "Shillong University <admissions@example.edu>";

let resendClient = null;
let smtpTransporter = null;

function getResendClient() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

function getSmtpTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!smtpTransporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure =
      String(process.env.SMTP_SECURE || "").toLowerCase() === "true" ||
      port === 465;

    smtpTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
            }
          : undefined,
    });
  }
  return smtpTransporter;
}

function normalizeMailPayload({
  email,
  to,
  subject,
  text,
  html,
  mailGenContent,
}) {
  const recipient = String(email || to || "").trim();
  if (!recipient) {
    throw new Error("Recipient email address is required");
  }

  let finalSubject = subject || "Notification — Shillong University";
  let finalHtml = html;
  let finalText = text;

  // Backward-compatible fallback if a caller passes mailGenContent instead of html/text
  if (!finalHtml && mailGenContent?.body) {
    const body = mailGenContent.body;
    const buttonLink = body.action?.button?.link;
    const buttonText = body.action?.button?.text || "Open Link";
    const buttonColor = body.action?.button?.color || "#E5852C";

    finalHtml = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#1f2937;">
        <p>Hi ${body.name || "there"},</p>
        ${body.intro ? `<p>${body.intro}</p>` : ""}
        ${body.action?.instruction ? `<p>${body.action.instruction}</p>` : ""}
        ${
          buttonLink
            ? `<p><a href="${buttonLink}" style="background:${buttonColor};color:#ffffff;padding:10px 20px;text-decoration:none;border-radius:4px;display:inline-block;">${buttonText}</a></p>`
            : ""
        }
        ${body.outro ? `<p>${body.outro}</p>` : ""}
      </div>
    `.trim();

    finalText =
      finalText ||
      [body.intro, body.action?.instruction, buttonLink, body.outro]
        .filter(Boolean)
        .join("\n");
  }

  if (!finalHtml && !finalText) {
    throw new Error("Email requires html, text, or mailGenContent");
  }

  return {
    from: EMAIL_FROM,
    to: recipient,
    subject: finalSubject,
    ...(finalHtml ? { html: finalHtml } : {}),
    ...(finalText ? { text: finalText } : {}),
  };
}

export async function sendEmail(payload) {
  const mail = normalizeMailPayload(payload);
  const resend = getResendClient();
  const transporter = getSmtpTransporter();

  if (!resend && !transporter) {
    throw new Error(
      "No email provider configured: set RESEND_API_KEY or SMTP_HOST in .env",
    );
  }

  // 1. Primary: Resend
  if (resend) {
    try {
      const { data, error } = await resend.emails.send(mail);
      if (error) {
        throw new Error(error.message || "Resend API error");
      }
      return { provider: "resend", id: data?.id ?? null };
    } catch (resendError) {
      if (!transporter) {
        throw resendError;
      }
      console.warn(
        "[email.service] Resend failed, falling back to SMTP:",
        resendError?.message || resendError,
      );
    }
  }

  // 2. Fallback: Nodemailer SMTP
  const info = await transporter.sendMail(mail);
  return { provider: "smtp", id: info?.messageId ?? null };
}

export default sendEmail;
