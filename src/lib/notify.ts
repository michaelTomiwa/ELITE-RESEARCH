import nodemailer from "nodemailer";

// ---- Email via Hostinger SMTP ----
let transporter: nodemailer.Transporter | null = null;
function mailer() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_PASS) return null;
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: Number(process.env.SMTP_PORT ?? 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

export async function sendEmail(to: string, subject: string, text: string) {
  const m = mailer();
  if (!m) { console.log(`[email:dev] to=${to} subject=${subject}\n${text}`); return; }
  await m.sendMail({
    from: process.env.MAIL_FROM, to, subject, text,
    html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border-top:4px solid #C9A227">
      <h2 style="font-family:Georgia,serif;color:#0B1F3A;margin:0 0 12px">Elite Research Institute</h2>
      <p style="color:#1E3A63;white-space:pre-line;line-height:1.6">${text.replace(/</g, "&lt;")}</p></div>`,
  });
}

// ---- SMS via Termii (Nigerian carriers; "dnd" route reaches DND numbers for OTP) ----
export function normalisePhone(p: string) {
  let d = p.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("0") && d.length === 11) d = "234" + d.slice(1);
  return d;
}

export async function sendSms(to: string, text: string) {
  const key = process.env.TERMII_API_KEY;
  if (!key) { console.log(`[sms:dev] to=${to} ${text}`); return; }
  const res = await fetch("https://api.ng.termii.com/api/sms/send", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ api_key: key, to: normalisePhone(to), from: process.env.TERMII_SENDER_ID ?? "EliteRI", sms: text, type: "plain", channel: "dnd" }),
  });
  if (!res.ok) throw new Error(`SMS failed: ${res.status}`);
}
