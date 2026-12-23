import "server-only";
import nodemailer from "nodemailer";
import { SITE } from "@/lib/site";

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
// whether or not an email went out, so nobody learns which emails have accounts,
// and a failed order email must never break an order.
//
// message: { to, subject, text, html, replyTo }. Replies go to replyTo, or else
// to the shop's address in src/lib/site.js when it is filled in.

let gmailTransport;

function getGmailTransport() {
  gmailTransport ??= nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD.replace(/\s+/g, ""), // Google shows it with spaces
    },
    // Give up on a slow mail server instead of waiting minutes
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return gmailTransport;
}

async function sendWithGmail({ to, replyTo, subject, text, html }) {
  await getGmailTransport().sendMail({
    from: { name: SITE.name, address: process.env.GMAIL_USER },
    to,
    replyTo,
    subject,
    text,
    html,
  });
}

async function sendWithResend({ to, replyTo, subject, text, html }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, reply_to: replyTo, subject, text, html }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
}

export async function sendEmail({ replyTo = SITE.email || undefined, ...rest }) {
  // One line only: a line break in a subject could add mail headers
  const message = { ...rest, replyTo, subject: rest.subject.replace(/\s+/g, " ") };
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
