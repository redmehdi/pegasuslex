import nodemailer, { type Transporter } from 'nodemailer';
import { smtpConfig } from './env';

let transporter: Transporter | null = null;

export const mailEnabled = () => smtpConfig() !== null;

export async function sendMail(
  to: string,
  subject: string,
  text: string,
  options: { replyTo?: string } = {},
): Promise<boolean> {
  const cfg = smtpConfig();
  if (!cfg) return false;
  try {
    transporter ??= nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: cfg.auth,
      dnsTimeout: 5_000,
      connectionTimeout: 5_000,
      greetingTimeout: 5_000,
      socketTimeout: 10_000,
    });
    await transporter.sendMail({ from: cfg.from, to, subject, text, replyTo: options.replyTo });
    return true;
  } catch (err) {
    const code = err instanceof Error && 'code' in err && typeof err.code === 'string' ? err.code : 'unknown error';
    console.error('[mail] send failed:', code);
    return false;
  }
}
