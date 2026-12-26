import escapeHtml from "../escapeHtml.js";

const BRAND_NAME = "Shillong University";
const BRAND_URL = "https://shillonguniversity.edu"; // Replace with your live site URL
const BUTTON_COLOR = "#E5852C";
const ADDRESS_LINE =
  "Shillong University, Mawlai, Shillong, Meghalaya 793022, India";
const SUPPORT_EMAIL = "support@shillonguniversity.edu";

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const emailVerificationTemplate = ({
  username = "Applicant",
  verificationUrl = "",
  portalUrl = "",
  expiryHours = 24,
} = {}) => {
  const safeName = escapeHtml(username);
  const safeHours = Math.max(1, Number(expiryHours) || 24);
  const hasVerifyUrl = isSafeHttpUrl(verificationUrl);
  const ctaUrl = hasVerifyUrl
    ? verificationUrl
    : isSafeHttpUrl(portalUrl)
      ? portalUrl
      : BRAND_URL;
  const safeCtaUrl = escapeHtml(ctaUrl);
  const safeBrandUrl = isSafeHttpUrl(BRAND_URL) ? escapeHtml(BRAND_URL) : "#";
  const safeSupportEmail = escapeHtml(SUPPORT_EMAIL);

  const subject = `Welcome to ${BRAND_NAME}`;

  const text = [
    `Welcome to ${BRAND_NAME}`,
    "",
    `Hello ${username},`,
    `Welcome to ${BRAND_NAME}! Your account is now active. Sign in to access your portal, complete your profile, and check announcements.`,
    hasVerifyUrl
      ? `Verify / Get Started: ${verificationUrl}`
      : `Get Started: ${ctaUrl}`,
    `This verification link expires in ${safeHours} hours.`,
    "",
    ADDRESS_LINE,
    `Privacy Policy | Contact Details | ${SUPPORT_EMAIL}`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f4f5f7;padding:24px 12px;">
    <tr>
      <td align="center">
        <!-- Main Email Card -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background-color:#ffffff;overflow:hidden;">

          <!-- Top Brand Header -->
          <tr>
            <td align="center" style="background-color:#ffffff;padding:28px 24px 24px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-right:12px;vertical-align:middle;">
                    <div style="width:14px;height:14px;border-radius:50%;background-color:${BUTTON_COLOR};margin:0 auto 5px;"></div>
                    <div style="width:18px;height:26px;border-radius:2px;background-color:#111827;margin:0 auto;"></div>
                  </td>
                  <td style="vertical-align:middle;font-size:22px;font-weight:700;color:#1f2937;letter-spacing:-0.2px;">
                    ${escapeHtml(BRAND_NAME)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Orange Banner with Mail Circle -->
          <tr>
            <td align="center" style="background-color:${BUTTON_COLOR};padding:30px 20px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" valign="middle" width="84" height="84" style="width:84px;height:84px;border-radius:50%;background-color:#ffffff;color:${BUTTON_COLOR};font-size:38px;line-height:84px;text-align:center;">
                    &#9993;
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding:36px 40px 28px;background-color:#ffffff;color:#1f2937;">
              <h1 style="margin:0 0 20px;font-size:28px;font-weight:500;line-height:1.25;color:#1f2937;">
                Welcome to ${escapeHtml(BRAND_NAME)}
              </h1>

              <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#374151;">
                Hello ${safeName},
              </p>

              <p style="margin:0 0 28px;font-size:15px;line-height:1.65;color:#374151;">
                Welcome to ${escapeHtml(BRAND_NAME)}! Your account is now active. Sign in to access your portal, complete your profile, and check announcements.
              </p>

              <!-- CTA Button -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 28px;">
                <tr>
                  <td align="center">
                    <a href="${safeCtaUrl}"
                       target="_blank"
                       style="display:inline-block;padding:13px 32px;background-color:${BUTTON_COLOR};color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;border-radius:4px;">
                      Get Started
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 16px;font-size:12px;line-height:1.5;color:#6b7280;text-align:center;">
                Verification link valid for ${safeHours} hours.
              </p>

              <!-- Divider -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="border-top:1px solid #c9be9a;font-size:0;line-height:0;height:1px;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Social & Footer -->
          <tr>
            <td align="center" style="padding:12px 28px 34px;background-color:#ffffff;color:#4b5563;font-size:13px;line-height:1.7;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 20px;">
                <tr>
                  <td style="padding:0 10px;">
                    <a href="${safeBrandUrl}" target="_blank" style="display:inline-block;width:28px;height:28px;line-height:28px;border-radius:50%;background-color:#1877f2;color:#ffffff;font-weight:700;font-size:15px;text-decoration:none;text-align:center;">f</a>
                  </td>
                  <td style="padding:0 10px;">
                    <a href="${safeBrandUrl}" target="_blank" style="display:inline-block;width:28px;height:28px;line-height:28px;border-radius:50%;background-color:#facc15;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;text-align:center;">&#9788;</a>
                  </td>
                  <td style="padding:0 10px;">
                    <a href="${safeBrandUrl}" target="_blank" style="display:inline-block;width:28px;height:28px;line-height:28px;border-radius:50%;background-color:#0a66c2;color:#ffffff;font-weight:700;font-size:13px;text-decoration:none;text-align:center;">in</a>
                  </td>
                  <td style="padding:0 10px;">
                    <a href="${safeBrandUrl}" target="_blank" style="display:inline-block;width:28px;height:28px;line-height:28px;border-radius:50%;background-color:#e1306c;color:#ffffff;font-weight:700;font-size:13px;text-decoration:none;text-align:center;">&#9678;</a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 12px;color:#374151;">
                ${escapeHtml(ADDRESS_LINE)}
              </p>

              <p style="margin:0;font-size:12px;color:#4b5563;">
                | <a href="${safeBrandUrl}/privacy-policy" target="_blank" style="color:#374151;text-decoration:none;">Privacy Policy</a>
                | <a href="${safeBrandUrl}/contact" target="_blank" style="color:#374151;text-decoration:none;">Contact Details</a>
                | <a href="mailto:${safeSupportEmail}" style="color:#2563eb;text-decoration:underline;">${safeSupportEmail}</a> |
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return { subject, text, html };
};

export default emailVerificationTemplate;
