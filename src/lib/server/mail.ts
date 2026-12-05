import nodemailer, { type Transporter } from 'nodemailer';
import { smtpConfig } from './env';

let transporter: Transporter | null = null;

export const mailEnabled = () => smtpConfig() !== null;

export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const cfg = smtpConfig();
  if (!cfg) return false;
  transporter ??= nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.auth,
  });
  try {
    await transporter.sendMail({ from: cfg.from, to, subject, text });
    return true;
  } catch (err) {
    console.error('[mail] send failed:', (err as Error).message);
    return false;
  }
}
