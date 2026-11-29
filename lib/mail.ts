// Outgoing mail via Gmail SMTP (nodemailer). Credentials come from env
// (MAIL_USER / MAIL_PASS) or the mail_config row (id=1) in the DB — the
// owner stores a Gmail App Password there. Returns false when mail is
// not configured or sending fails, so callers can fall back honestly.
import nodemailer from 'nodemailer';
import { db } from './db';
import { ensureSchema2 } from './schema2';

let cached: { user: string; pass: string } | null | undefined;

export async function getMailConfig(): Promise<{ user: string; pass: string } | null> {
  if (cached !== undefined) return cached;
  let user = process.env.MAIL_USER || '';
  let pass = process.env.MAIL_PASS || '';
  if (!user || !pass) {
    try {
      const sql = db();
      await ensureSchema2(sql);
      const rows = (await sql`SELECT mail_user, mail_pass FROM mail_config WHERE id = 1`) as unknown as { mail_user: string; mail_pass: string }[];
      if (rows.length) {
        user = rows[0].mail_user || user;
        pass = rows[0].mail_pass || pass;
      }
    } catch {
      /* mail stays unconfigured */
    }
  }
  cached = user && pass ? { user, pass } : null;
  return cached;
}

export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const cfg = await getMailConfig();
  if (!cfg) return false;
  try {
    const transport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: cfg.user, pass: cfg.pass },
    });
    await transport.sendMail({ from: `"Sigma Pack" <${cfg.user}>`, to, subject, text });
    return true;
  } catch {
    return false;
  }
}
