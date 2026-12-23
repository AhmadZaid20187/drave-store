import { SITE } from "@/lib/site";
import { button, emailLayout, esc, paragraph } from "./layout";

// "Forgot password" email. Returns { subject, text, html }.
export function passwordResetEmail({ name, url }) {
  const greeting = name ? `Hi ${name},` : "Hi,";
  const ignore = "If this wasn't you, ignore this email. Your password stays the same.";

  const text = `${greeting}

Someone asked to reset the password for your ${SITE.name} account.
Open this link to choose a new password (it works once, for 1 hour):

${url}

${ignore}

${SITE.name}`;

  const html = emailLayout({
    title: "Reset your password",
    preview: "The link works once, for 1 hour.",
    body: [
      paragraph(esc(greeting)),
      paragraph(`Someone asked to reset the password for your ${esc(SITE.name)} account. The link works once, for 1 hour.`),
      button("Choose a new password", url),
      paragraph(esc(ignore)),
    ].join("\n"),
  });

  return { subject: `Reset your ${SITE.name} password`, text, html };
}
