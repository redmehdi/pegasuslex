/**
 * Configuración de servidor leída en tiempo de ejecución (process.env),
 * no en el build: así se puede cambiar en hPanel sin recompilar.
 */
const read = (key: string): string => (process.env[key] ?? '').trim();

export function dbConfig() {
  const host = read('DB_HOST');
  const user = read('DB_USER');
  const database = read('DB_NAME');
  if (!host || !user || !database) return null;
  return {
    host,
    port: Number(read('DB_PORT') || 3306),
    user,
    password: process.env.DB_PASSWORD ?? '',
    database,
  };
}

export function smtpConfig() {
  const host = read('SMTP_HOST');
  const user = read('SMTP_USER');
  const pass = process.env.SMTP_PASSWORD ?? '';
  const from = read('MAIL_FROM') || user;
  if (!host || !user || !pass) return null;
  const port = Number(read('SMTP_PORT') || 465);
  return { host, port, secure: port === 465, auth: { user, pass }, from };
}

export const notifyEmail = () => read('NOTIFY_EMAIL') || null;
export const ipHashSalt = () => read('IP_HASH_SALT') || null;
export const siteUrl = () => (read('SITE_URL') || 'https://pegasuslex.eu').replace(/\/+$/, '');
