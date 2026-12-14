import "server-only";
import nodemailer from "nodemailer";

// sendEmail: the one place the site sends email from. It picks the first
// sender that is set up in .env.local (see .env.example):
//
//   1. Gmail: GMAIL_USER + GMAIL_APP_PASSWORD (a Google "app password", not
//      the normal Gmail password). Fine for testing and small volume
//      (Gmail allows about 500 emails a day).
//   2. Resend: RESEND_API_KEY + EMAIL_FROM, for the live site once a domain
//      is verified there.
//   3. Neither: nothing is sent. In development the email is printed in the
//      terminal running `npm run dev`; in production an error is logged.
//
// Never throws: the caller (e.g. "forgot password") must answer the same way
// whether or not an email went out, so nobody learns which emails have accounts.

let gmailTransport;

function getGmailTransport() {
  gmailTransport ??= nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD.replace(/\s+/g, ""), // Google shows it with spaces
    },
  });
  return gmailTransport;
}

async function sendWithGmail({ to, subject, text, html }) {
  await getGmailTransport().sendMail({
    from: `"DRAVE" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  });
}

async function sendWithResend({ to, subject, text, html }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text, html }),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
}

export async function sendEmail(message) {
  const sender =
    process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD
      ? sendWithGmail
      : process.env.RESEND_API_KEY && process.env.EMAIL_FROM
        ? sendWithResend
        : null;

  if (!sender) {
    if (process.env.NODE_ENV === "production") {
      console.error(`Email not sent (no email sender in the env): "${message.subject}"`);
    } else {
      console.log(
        `\n--- Email (dev, not sent) ---\nTo: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n-----------------------------\n`
      );
    }
    return false;
  }

  try {
    await sender(message);
    return true;
  } catch (error) {
    console.error(`Email "${message.subject}" failed:`, error?.message ?? error);
    return false;
  }
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Password reset email, plain text plus a simple DRAVE-styled HTML version
export function passwordResetEmail({ name, url }) {
  const greeting = name ? `Hi ${name},` : "Hi,";
  const text = `${greeting}

Someone asked to reset the password for your DRAVE account.
Open this link to choose a new password (it works once, for 1 hour):

${url}

If this wasn't you, ignore this email. Your password stays the same.

DRAVE`;

  const html = `<div style="background:#FAF8F5;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#0A0A0A">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #E5E5E5;padding:32px">
    <p style="margin:0 0 24px;font-size:20px;letter-spacing:0.3em;font-weight:bold">DRAVE</p>
    <p style="margin:0 0 16px;font-size:14px">${escapeHtml(greeting)}</p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6">Someone asked to reset the password for your DRAVE account. The link works once, for 1 hour.</p>
    <a href="${escapeHtml(url)}" style="display:inline-block;background:#0A0A0A;color:#ffffff;text-decoration:none;padding:14px 28px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase">Choose a new password</a>
    <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#737373">If this wasn't you, ignore this email. Your password stays the same.</p>
  </div>
</div>`;

  return { subject: "Reset your DRAVE password", text, html };
}
