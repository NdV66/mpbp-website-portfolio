/**
 * Photos are made smaller in the browser before they are sent: phone photos of 4 to 8 MB become
 * JPEGs of well under 1 MB, so several fit into one e-mail and under the hosting's upload limits.
 * Drawing the picture onto a canvas also drops its hidden details (EXIF), such as where it was taken.
 * A photo the browser cannot read (HEIC outside Safari, a broken file) is passed on unchanged; the
 * size limits in `validateFiles` then decide whether it can go.
 */

/** Longest side of a sent photo, in pixels: enough to see a window frame or a joint. */
export const PHOTO_MAX_SIDE = 1600;
/** Aim for at most this many bytes per photo; quality goes down step by step until it fits. */
export const PHOTO_TARGET_BYTES = 900 * 1024;
/** JPEG qualities tried in turn; the last result is kept even when it is still over the target. */
export const PHOTO_QUALITIES = [0.85, 0.75, 0.65, 0.55] as const;

export interface Size {
  width: number;
  height: number;
}

/** The size that fits within `maxSide` on both sides, keeping the proportions. Never enlarges. */
export function fitWithin({ width, height }: Size, maxSide: number): Size {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** "IMG_0012.HEIC" becomes "IMG_0012.jpg". */
export function jpegName(name: string): string {
  const dot = name.lastIndexOf('.');
  return `${dot > 0 ? name.slice(0, dot) : name}.jpg`;
}

/** A picture ready to be drawn; `close` frees its memory. */
export interface DecodedPhoto extends Size {
  draw: (target: Size) => PhotoCanvas;
  close: () => void;
}

/** A drawn picture that can be encoded at different qualities. */
export interface PhotoCanvas {
  encode: (quality: number) => Promise<Blob>;
}

/** How a file is decoded and drawn. The browser's own by default; tests pass their own. */
export interface PhotoTools {
  decode: (file: File) => Promise<DecodedPhoto>;
}

/** Shrinks one photo, or returns the file unchanged when the browser cannot read it. */
export async function shrinkPhoto(file: File, tools: PhotoTools = browserTools): Promise<File> {
  let photo: DecodedPhoto;
  try {
    photo = await tools.decode(file);
  } catch {
    return file;
  }
  try {
    const canvas = photo.draw(fitWithin(photo, PHOTO_MAX_SIDE));
    let blob: Blob | undefined;
    for (const quality of PHOTO_QUALITIES) {
      blob = await canvas.encode(quality);
      if (blob.size <= PHOTO_TARGET_BYTES) break;
    }
    if (!blob) return file;
    // The new copy is preferred (it carries no hidden details), unless even the lowest quality
    // stays over the target while the original is smaller.
    if (blob.size > PHOTO_TARGET_BYTES && file.size < blob.size) return file;
    return new File([blob], jpegName(file.name), {
      type: 'image/jpeg',
      lastModified: file.lastModified,
    });
  } catch {
    return file;
  } finally {
    photo.close();
  }
}

/** Shrinks every photo, one after another (several 12-megapixel pictures at once can exhaust a phone). */
export async function shrinkPhotos(
  files: readonly File[],
  tools: PhotoTools = browserTools,
): Promise<File[]> {
  const result: File[] = [];
  for (const file of files) result.push(await shrinkPhoto(file, tools));
  return result;
}

/** Decoding with `createImageBitmap` (turned the right way up) and drawing on a canvas. */
export const browserTools: PhotoTools = {
  async decode(file) {
    if (typeof createImageBitmap !== 'function') throw new Error('no createImageBitmap');
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return {
      width: bitmap.width,
      height: bitmap.height,
      close: () => {
        bitmap.close();
      },
      draw(target) {
        const canvas = document.createElement('canvas');
        canvas.width = target.width;
        canvas.height = target.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('no 2d context');
        // JPEG has no transparency: a white background instead of black for transparent PNGs.
        context.fillStyle = 'white';
        context.fillRect(0, 0, target.width, target.height);
        context.imageSmoothingQuality = 'high';
        context.drawImage(bitmap, 0, 0, target.width, target.height);
        return {
          encode: (quality) =>
            new Promise<Blob>((resolve, reject) => {
              canvas.toBlob(
                (blob) => {
                  if (blob) resolve(blob);
                  else reject(new Error('encoding failed'));
                },
                'image/jpeg',
                quality,
              );
            }),
        };
      },
    };
  },
};
