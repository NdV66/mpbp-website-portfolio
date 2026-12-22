/**
 * Counts the parts of a multipart body without parsing it. The platform parser has no limit of
 * its own, so tens of thousands of tiny fields would each become an object. Returns `null` when
 * the content type names no boundary. Stops counting just past `max`.
 */
export function countParts(body: Buffer, contentType: string, max: number): number | null {
  const match = /;\s*boundary=(?:"([^"]{1,200})"|([^\s;]{1,200}))/i.exec(contentType);
  const boundary = match?.[1] ?? match?.[2];
  if (!boundary) return null;

  const delimiter = Buffer.from(`--${boundary}`);
  let found = 0;
  for (let at = body.indexOf(delimiter); at !== -1; at = body.indexOf(delimiter, at + 1)) {
    found += 1;
    // One delimiter closes the body, so `max` parts show `max + 1` delimiters.
    if (found > max + 1) break;
  }
  return Math.max(found - 1, 0);
}
