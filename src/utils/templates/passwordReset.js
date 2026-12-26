const BRAND_NAME = "MIT University Meghalaya (Shillong University)";
const ACCENT_COLOR = "#EA580C";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeHttpUrl(url = "") {
  try {
    const parsed = new URL(String(url));
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function passwordResetTemplate({
  recipientName = "User",
  resetUrl = "",
  expiryMinutes = 15,
}) {
  const safeName = escapeHtml(recipientName);
  const safeMinutes = Math.max(Number(expiryMinutes) || 15, 1);
  const hasValidUrl = isSafeHttpUrl(resetUrl);
  const safeHref = hasValidUrl ? escapeHtml(resetUrl) : "#";

  const subject = `Reset your password — ${BRAND_NAME} Admissions`;

  const text = [
    `Hi ${recipientName},`,
    "",
    `We received a request to reset the password for your ${BRAND_NAME} Admissions account.`,
    hasValidUrl ? `Reset link: ${resetUrl}` : "Reset link unavailable.",
    `This link expires in ${safeMinutes} minutes and can only be used once.`,
    "",
    "If you did not request a password reset, you can safely ignore this email. Your current password will remain unchanged.",
  ].join("\n");

  const fallbackBlock = hasValidUrl
    ? `
      <p style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#6b7280;">
        If the button doesn't work, copy and paste this link into your browser:
      </p>
      <p style="margin:6px 0 0;font-size:12px;line-height:1.5;color:#374151;word-break:break-all;">
        ${safeHref}
      </p>
    `
    : `
      <p style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#b91c1c;">
        The reset link was missing or invalid. Please request a new password reset email.
      </p>
    `;

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f3f4f6;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="background-color:#111827;padding:20px 24px;color:#ffffff;">
                <div style="font-size:16px;font-weight:700;letter-spacing:0.2px;">${escapeHtml(BRAND_NAME)}</div>
                <div style="font-size:12px;color:#d1d5db;margin-top:4px;">Admissions &amp; CRM Security Notice</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 24px;">
                <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#111827;">Reset Your Password</h1>
                <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#374151;">Hi ${safeName},</p>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#374151;">
                  We received a request to reset your password. Click the button below to choose a new password. This link expires in <strong>${safeMinutes} minutes</strong> and can only be used once.
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto 20px;">
                  <tr>
                    <td align="center" style="background-color:${ACCENT_COLOR};border-radius:6px;">
                      <a href="${safeHref}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
                        Reset Password
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#4b5563;">
                  Didn't ask for this? No action is needed—your existing password stays active.
                </p>
                ${fallbackBlock}
              </td>
            </tr>
            <tr>
              <td style="background-color:#f9fafb;border-top:1px solid #e5e7eb;padding:16px 24px;font-size:12px;line-height:1.5;color:#6b7280;">
                This is an automated message from ${escapeHtml(BRAND_NAME)}. Please do not reply directly to this email.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return { subject, text, html };
}

export default passwordResetTemplate;
