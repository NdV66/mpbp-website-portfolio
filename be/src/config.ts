export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
}

export interface Config {
  port: number;
  /** `null`: do not send, print the message (local development). */
  smtp: SmtpConfig | null;
  /** The virus scanner; `null`: attachments are not scanned (local development only). */
  clamd: { host: string; port: number } | null;
  to: string;
  from: string;
  allowedOrigins: readonly string[];
  trustProxy: boolean;
}

type Env = Readonly<Record<string, string | undefined>>;

/** Reads the settings and fails at start-up, naming every missing variable at once. */
export function loadConfig(env: Env): Config {
  const transport = env.MAIL_TRANSPORT ?? 'smtp';
  if (transport !== 'smtp' && transport !== 'log') {
    throw new Error('MAIL_TRANSPORT must be "smtp" or "log"');
  }
  const sends = transport === 'smtp';
  const missing: string[] = [];
  /** Required when e-mail is really sent; otherwise the fallback will do. */
  const read = (name: string, fallback = ''): string => {
    const value = env[name] ?? '';
    if (value.trim()) return value;
    if (sends) missing.push(name);
    return fallback;
  };

  const smtp = sends
    ? {
        host: read('SMTP_HOST').trim(),
        port: Number(env.SMTP_PORT ?? 465),
        user: read('SMTP_USER').trim(),
        // Not trimmed: a password may start or end with a space.
        pass: read('SMTP_PASS'),
      }
    : null;
  const to = read('ENQUIRY_TO', 'to@example.com').trim();
  const from = read('ENQUIRY_FROM', 'from@example.com').trim();

  const allowedOrigins = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  // A service that really sends must know which website may ask it to.
  if (sends && allowedOrigins.length === 0) missing.push('ALLOWED_ORIGINS');

  // Really sending also means attachments from strangers: they have to be scanned.
  const clamdHost = (env.CLAMD_HOST ?? '').trim();
  if (sends && !clamdHost) missing.push('CLAMD_HOST');

  if (missing.length > 0) throw new Error(`Missing settings: ${missing.join(', ')}`);

  return {
    port: Number(env.PORT ?? 3001),
    smtp,
    clamd: clamdHost ? { host: clamdHost, port: Number(env.CLAMD_PORT ?? 3310) } : null,
    to,
    from,
    allowedOrigins,
    trustProxy: env.TRUST_PROXY === 'true',
  };
}
