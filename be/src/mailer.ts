import nodemailer from 'nodemailer';
import type { Config } from './config';
import type { Attachment, ParsedEnquiry } from './enquiry';

export interface Mail {
  from: string;
  to: string;
  replyTo?: { name: string; address: string };
  subject: string;
  text: string;
  attachments: Attachment[];
}

/** Resolves once the mail server has accepted the message. */
export type Mailer = (mail: Mail) => Promise<void>;

/**
 * What may be logged about a failed send: the error codes only. The mail server's reply text can
 * quote addresses, including the visitor's.
 */
export function describeSendError(error: unknown): string {
  const { code, responseCode } = (error ?? {}) as { code?: unknown; responseCode?: unknown };
  const parts = [code, responseCode].filter(
    (part) => typeof part === 'string' || typeof part === 'number',
  );
  return parts.join(' ') || 'unknown';
}

/** The e-mail the business receives. Plain text: nothing the visitor typed is read as markup. */
export function composeMail(
  enquiry: ParsedEnquiry,
  { from, to }: Pick<Config, 'from' | 'to'>,
): Mail {
  const { leftOut = [] } = enquiry;
  const warning = [
    `FILES MISSING: the virus scanner was not available, so ${String(leftOut.length)} file(s) were not`,
    `attached: ${leftOut.join(', ')}. Please ask the sender for them again.`,
    '',
  ];
  const lines = [
    ...(leftOut.length > 0 ? warning : []),
    `Name: ${enquiry.name}`,
    `Phone: ${enquiry.phone || '(not given)'}`,
    `Email: ${enquiry.email || '(not given)'}`,
    `Postcode: ${enquiry.postcode}`,
    `Service: ${enquiry.service}`,
    '',
    'About the project:',
    enquiry.message || '(nothing written)',
    '',
    `Attachments: ${String(enquiry.attachments.length)}`,
    'The visitor ticked the data processing consent box.',
  ];
  return {
    from,
    to,
    // "Reply" in the mail program then answers the visitor.
    ...(enquiry.email ? { replyTo: { name: enquiry.name, address: enquiry.email } } : {}),
    subject: `New enquiry: ${enquiry.service}, ${enquiry.postcode}`,
    text: lines.join('\n'),
    attachments: enquiry.attachments,
  };
}

export function createMailer(config: Config, log: (line: string) => void): Mailer {
  const { smtp } = config;
  if (!smtp) {
    return (mail) => {
      log(`[mail not sent: MAIL_TRANSPORT=log]\nSubject: ${mail.subject}\n${mail.text}`);
      return Promise.resolve();
    };
  }
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    // 465 is TLS from the first byte; other ports upgrade with STARTTLS, which we then require.
    secure: smtp.port === 465,
    requireTLS: true,
    tls: { minVersion: 'TLSv1.2' },
    // Attachments are bytes we hold: never let a message make the library read a file or a URL.
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 60_000,
  });
  return async (mail) => {
    await transport.sendMail(mail);
  };
}
