/**
 * Why some tests do not run on the Safari engine (the `iphone` and `tablet` projects). The same
 * behaviour is covered in Chromium, where it can be driven.
 */
export const SAFARI_TAB =
  'Safari moves Tab only between form controls unless the visitor turns on "Press Tab to highlight each item"; the keyboard order is checked in Chromium.';
