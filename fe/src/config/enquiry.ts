/**
 * Limits for the files a visitor can attach to the enquiry form, checked after the photos have
 * been made smaller in the browser (`lib/enquiry/resize.ts`: about 0.2 to 0.9 MB each). The PHP
 * sender gets the same numbers through `be/php/app/shared.json`.
 */
export const enquiryLimits = {
  maxFiles: 5,
  /**
   * Size of one file, in megabytes. 2 MB is PHP's default `upload_max_filesize`: a shrunk photo
   * is far below it, so only a photo the browser could not shrink (HEIC outside Safari) can hit it,
   * and the visitor is told so instead of the hosting dropping the file.
   */
  maxFileSizeMb: 2,
  /**
   * Size of all files together. They travel as e-mail attachments, which base64 makes a third
   * bigger, and OVH accepts e-mails of up to 10 MB in all; PHP's default `post_max_size` is 8 MB.
   */
  maxTotalSizeMb: 5,
} as const;

/**
 * Photos only, the same four types the PHP sender accepts (`be/php/app/src/Files.php`, which
 * checks the bytes of each file). PDFs and other documents are refused on purpose: safer to open.
 */
export const acceptedFileTypes = {
  mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
  /** Used when the browser gives no type, as some do for HEIC photos. */
  extensions: ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'],
} as const;

/** The `accept` attribute of the file input: the same types, by MIME type and by ending. */
export const fileInputAccept = [
  ...acceptedFileTypes.mimeTypes,
  ...acceptedFileTypes.extensions.map((extension) => `.${extension}`),
].join(',');
