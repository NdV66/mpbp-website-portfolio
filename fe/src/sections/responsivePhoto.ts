// Build-time helper for the .astro sections: turns an imported photo into the sizes the page
// needs. The files are generated during the build and served from our own origin.
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { PhotoSource } from '@ui/Photo';

export interface PhotoRequest {
  /** From the dictionary. */
  alt: string;
  /** Candidate widths in pixels; wider than the original is not generated. */
  widths: readonly number[];
  /** How wide the frame is, as the `sizes` attribute wants it. */
  sizes: string;
  /** What stays in view when the frame crops the photo, as CSS `object-position`. */
  position?: string;
  /** WebP quality; lower for the large, early photo. */
  quality?: number;
}

export async function responsivePhoto(
  source: ImageMetadata,
  { alt, widths, sizes, position, quality = 66 }: PhotoRequest,
): Promise<PhotoSource> {
  const available = [...new Set(widths.map((width) => Math.min(width, source.width)))];
  const image = await getImage({
    src: source,
    width: Math.max(...available),
    widths: available,
    sizes,
    format: 'webp',
    quality,
  });
  return {
    src: image.src,
    srcSet: image.srcSet.attribute,
    sizes,
    alt,
    ...(position !== undefined && { position }),
  };
}
