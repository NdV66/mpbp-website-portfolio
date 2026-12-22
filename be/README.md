# Enquiry sender

Receives the contact form (`POST /api/enquiry`, multipart) and e-mails it to the business over
SMTP. Nothing is stored. What visitors type is not logged.

## Local development

```sh
cp be/.env.example be/.env   # MAIL_TRANSPORT=log prints the e-mail instead of sending it
npm --prefix be run dev      # listens on port 3001
pnpm dev                     # in another terminal; the site forwards /api to port 3001
```

## What it checks

- The same field rules and limits as the form (imported from `fe/src`), plus text lengths.
- Files by their content, not their name: JPEG, PNG, GIF, WebP, HEIC, AVIF, PDF.
- Every attachment is scanned by ClamAV (its own container; nothing leaves the server).
  An infected file: nothing is sent and the form asks to choose the files again. Scanner not
  available: the enquiry is sent without attachments, with a note to ask the sender for them.

## Protection against abuse

- Only the allowed origin may post (required when really sending; a missing `Origin` is refused).
- A hidden field for robots; five tries per address (IPv6: per /64) in ten minutes; thirty
  e-mails an hour in total. The last one means a determined sender can use up the hour: the form
  then shows its failure message, which points to WhatsApp and the phone.
- At most 20 parts, 20 MB of files, two uploads at a time and one per sender.
- One plain reply address; no control or direction characters in single-line values; attachment
  names cleaned, with the ending of the real file type.
- Logs say why something was refused, never who sent it or what they typed.
- Container: not root, read-only, no capabilities, memory, process and log size limits.
- No scanner finds everything: open unexpected attachments with care all the same.

## Deployment

Not deployed anywhere. The production site runs the PHP sender in `php/` on shared hosting. This
Node sender is kept for local development (`pnpm dev:api`) and as a reference for the rules the PHP
sender mirrors.
