const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

const LOGO_CANDIDATES = [
  path.resolve(__dirname, "../assets/Devguru.png"),
  path.resolve(__dirname, "../../Frontend/public/Devguru.png"),
];

const getLogoAttachment = () => {
  const found = LOGO_CANDIDATES.find((p) => fs.existsSync(p));
  if (!found) return null;
  return {
    filename: "Devguru.png",
    path: found,
    cid: "devguru-logo",
  };
};

const createTransporter = () => {
  const user = (process.env.EMAIL_USER || "").trim();
  const pass = (process.env.EMAIL_PASS || "").trim();
  const service = (process.env.EMAIL_SERVICE || "gmail").trim();

  if (!user || !pass) {
    throw new Error("Email credentials are not configured on the server");
  }

  return nodemailer.createTransport({
    service,
    auth: { user, pass },
  });
};

const sendPasswordOtpEmail = async ({ to, name = "Customer", otp, expiresMinutes = 10 }) => {
  const transporter = createTransporter();
  const from =
    (process.env.EMAIL_FROM || "").trim() ||
    (process.env.EMAIL_USER || "").trim();
  const replyTo = (process.env.SUPPORT_EMAIL || "").trim() || from;

  const subject = "Devguru Agarbatti - Password Change OTP Verification";
  const text = [
    `Hello ${name},`,
    "",
    `Your One-Time Password (OTP) to change your account password is: ${otp}`,
    `This OTP is valid for ${expiresMinutes} minutes.`,
    "",
    "If you did not request a password change, please ignore this email.",
    "",
    "Devguru Agarbatti Support",
  ].join("\n");

  const logoAttachment = getLogoAttachment();
  const logoMarkup = logoAttachment
    ? `
      <div style="display: inline-block; padding: 10px 18px; margin-bottom: 10px; border-radius: 14px; background: #ffffff; border: 1.5px solid #e8b33c;">
        <img src="cid:devguru-logo" alt="Devguru Agarbatti" width="128" style="display: block; max-width: 128px; height: auto; border: 0;" />
      </div>`
    : `<h2 style="margin: 0; font-size: 22px; letter-spacing: 0.04em;">Devguru Agarbatti</h2>`;

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border-radius: 16px; border: 1px solid #e6d4f2; background: #fffaf2; color: #341944;">
      <div style="padding: 20px; border-radius: 12px; background: linear-gradient(120deg, #2b0640, #4a1266); color: #fffaf0; text-align: center; border-bottom: 3px solid #e8b33c;">
        ${logoMarkup}
        <p style="margin: 4px 0 0; font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #f8e08e;">Password Change Verification</p>
      </div>
      <div style="padding: 22px 8px 10px;">
        <p style="margin: 0 0 12px; font-size: 15px;">Hello <strong>${String(name).replace(/[<>&"]/g, "")}</strong>,</p>
        <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6;">
          Use the following 6-digit One-Time Password (OTP) to verify your request and update your account password:
        </p>
        <div style="margin: 0 0 18px; padding: 14px; border-radius: 12px; background: #ffffff; border: 1.5px dashed #d99f26; text-align: center;">
          <span style="font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #2b0640;">${otp}</span>
        </div>
        <p style="margin: 0 0 10px; font-size: 13px; color: #765c85;">
          This OTP expires in <strong>${expiresMinutes} minutes</strong>. Please do not share this code with anyone.
        </p>
        <p style="margin: 0; font-size: 12px; color: #8a7a96;">
          If you did not request a password change, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    replyTo,
    subject,
    text,
    html,
    attachments: logoAttachment ? [logoAttachment] : [],
  });
};

module.exports = {
  sendPasswordOtpEmail,
};
