import { SITE } from "@/lib/site";

// The DRAVE look for emails: black bar, white card, small uppercase labels.
// Emails can't use Tailwind or our fonts, and Gmail drops most CSS, so this is
// tables and inline styles only. One column, so it fits a phone.
//
// Everything that comes from a customer or the database must go through esc().

export const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const FONT = "font-family:Arial,Helvetica,sans-serif";

export const paragraph = (html) =>
  `<p style="margin:0 0 16px;${FONT};font-size:15px;line-height:1.6;color:#404040">${html}</p>`;

export const smallLabel = (text) =>
  `<p style="margin:0 0 8px;${FONT};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#737373">${esc(text)}</p>`;

export const button = (label, url) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr><td bgcolor="#0A0A0A" style="background:#0A0A0A"><a href="${esc(url)}" style="display:inline-block;padding:16px 28px;${FONT};font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;

export const divider = `<div style="border-top:1px solid #E5E5E5;margin:8px 0 24px;font-size:0;line-height:0">&nbsp;</div>`;

// preview: the grey line the inbox shows after the subject
// footer:  extra line under the card (HTML)
export function emailLayout({ title, preview, body, footer = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:#FAF8F5">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FAF8F5" style="background:#FAF8F5">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
<tr><td bgcolor="#0A0A0A" style="background:#0A0A0A;padding:24px;${FONT};font-size:20px;font-weight:bold;letter-spacing:7px;color:#ffffff">${esc(SITE.name)}</td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border:1px solid #E5E5E5;border-top:0;padding:32px 24px">
<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;font-weight:normal;color:#0A0A0A">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:20px 24px;${FONT};font-size:12px;line-height:1.6;color:#737373">${footer}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
