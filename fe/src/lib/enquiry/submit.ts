import { takeChallenge } from './challenge';

/** What the visitor sent, already validated and tidied up. */
export interface Enquiry {
  name: string;
  /** May be empty when an e-mail address is given. */
  phone: string;
  /** May be empty when a phone number is given. */
  email: string;
  /** Formatted: "RG1 1AA". */
  postcode: string;
  /** Value of the chosen service option. */
  service: string;
  message: string;
  files: readonly File[];
}

/**
 * Delivers an enquiry. Resolves when it was accepted and rejects when it was not, so the form can
 * show a failure and keep what the visitor typed. This is the one seam between the form and the
 * sender service in `/be`.
 */
export type EnquirySubmitter = (enquiry: Enquiry) => Promise<void>;

/** The server refused the attachments: its virus scanner flagged one of them. */
export class AttachmentRejected extends Error {}

/** Same origin as the page: the web server forwards `/api` to the sender (Node on the preview, PHP on the hosting). */
export const ENQUIRY_ENDPOINT = '/api/enquiry';

/** Long enough to upload the largest allowed attachments on a slow phone connection. */
const TIMEOUT_MS = 120_000;

export const submitEnquiry: EnquirySubmitter = async (enquiry) => {
  const body = new FormData();
  const { files, ...fields } = enquiry;
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  // The proof that a browser is posting (see challenge.ts); absent when the server has none.
  const challenge = await takeChallenge();
  if (challenge) body.append('challenge', challenge);
  // The form does not send without the ticked box; the server checks it again.
  body.append('consent', 'yes');
  // `files[]`: with this name a PHP sender receives every file, not only the last one.
  for (const file of files) body.append('files[]', file, file.name);

  const response = await fetch(ENQUIRY_ENDPOINT, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const answer = (await response.json().catch(() => null)) as {
      errors?: { files?: unknown };
    } | null;
    if (answer?.errors?.files === 'infected') throw new AttachmentRejected();
    throw new Error(`Enquiry was not accepted (HTTP ${String(response.status)})`);
  }
};
