import { describe, expect, it, vi } from 'vitest';
import {
  PHOTO_MAX_SIDE,
  PHOTO_QUALITIES,
  PHOTO_TARGET_BYTES,
  fitWithin,
  jpegName,
  shrinkPhoto,
  shrinkPhotos,
  type DecodedPhoto,
  type PhotoTools,
  type Size,
} from './resize';

const file = (name: string, size: number, type = 'image/jpeg') =>
  new File([new Uint8Array(size)], name, { type, lastModified: 42 });

/** A fake decoder: a picture of the given size whose encoded bytes depend on the quality. */
function tools(
  size: Size,
  bytesAt: (quality: number) => number,
): PhotoTools & { drawn: Size[]; closed: number } {
  const state = { drawn: [] as Size[], closed: 0 };
  return {
    ...state,
    get drawn() {
      return state.drawn;
    },
    get closed() {
      return state.closed;
    },
    decode: () =>
      Promise.resolve<DecodedPhoto>({
        ...size,
        close: () => {
          state.closed += 1;
        },
        draw: (target) => {
          state.drawn.push(target);
          return {
            encode: (quality) => Promise.resolve(new Blob([new Uint8Array(bytesAt(quality))])),
          };
        },
      }),
  };
}

describe('fitWithin', () => {
  it('scales the longest side down to the limit, keeping proportions', () => {
    expect(fitWithin({ width: 4032, height: 3024 }, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin({ width: 3024, height: 4032 }, 1600)).toEqual({ width: 1200, height: 1600 });
  });

  it('never enlarges a small picture', () => {
    expect(fitWithin({ width: 800, height: 600 }, 1600)).toEqual({ width: 800, height: 600 });
  });

  it('keeps at least one pixel on a very thin picture', () => {
    expect(fitWithin({ width: 10000, height: 2 }, 1600)).toEqual({ width: 1600, height: 1 });
  });
});

describe('jpegName', () => {
  it('swaps the ending for .jpg', () => {
    expect(jpegName('IMG_0012.HEIC')).toBe('IMG_0012.jpg');
    expect(jpegName('my.house.png')).toBe('my.house.jpg');
  });

  it('adds .jpg to a name without an ending', () => {
    expect(jpegName('photo')).toBe('photo.jpg');
    expect(jpegName('.hidden')).toBe('.hidden.jpg');
  });
});

describe('shrinkPhoto', () => {
  it('draws a big photo at most PHOTO_MAX_SIDE wide and sends it as a JPEG', async () => {
    const fake = tools({ width: 4000, height: 3000 }, () => 300_000);
    const result = await shrinkPhoto(file('IMG_1.HEIC', 6_000_000, 'image/heic'), fake);
    expect(fake.drawn).toEqual([{ width: PHOTO_MAX_SIDE, height: 1200 }]);
    expect(result.name).toBe('IMG_1.jpg');
    expect(result.type).toBe('image/jpeg');
    expect(result.size).toBe(300_000);
    expect(result.lastModified).toBe(42);
    expect(fake.closed).toBe(1);
  });

  it('lowers the quality step by step until the photo fits the target', async () => {
    const asked: number[] = [];
    const fake = tools({ width: 1600, height: 1200 }, (quality) => {
      asked.push(quality);
      return quality > 0.7 ? PHOTO_TARGET_BYTES + 1 : PHOTO_TARGET_BYTES;
    });
    const result = await shrinkPhoto(file('a.jpg', 5_000_000), fake);
    expect(asked).toEqual([0.85, 0.75, 0.65]);
    expect(result.size).toBe(PHOTO_TARGET_BYTES);
  });

  it('keeps the lowest quality when nothing fits, if it is still smaller than the original', async () => {
    const fake = tools({ width: 1600, height: 1200 }, () => PHOTO_TARGET_BYTES * 2);
    const result = await shrinkPhoto(file('a.jpg', 8_000_000), fake);
    expect(result.size).toBe(PHOTO_TARGET_BYTES * 2);
    expect(result.name).toBe('a.jpg');
  });

  it('keeps the original when the copy would be over the target and bigger', async () => {
    const original = file('a.png', 1_000_000, 'image/png');
    const fake = tools({ width: 1000, height: 800 }, () => 1_200_000);
    expect(await shrinkPhoto(original, fake)).toBe(original);
  });

  it('prefers the new copy of a small photo, which carries no hidden details', async () => {
    const fake = tools({ width: 800, height: 600 }, () => 120_000);
    const result = await shrinkPhoto(file('small.jpg', 100_000), fake);
    expect(result.size).toBe(120_000);
  });

  it('passes a photo the browser cannot read on unchanged', async () => {
    const original = file('IMG_2.HEIC', 3_000_000, 'image/heic');
    const unreadable: PhotoTools = { decode: () => Promise.reject(new Error('unsupported')) };
    expect(await shrinkPhoto(original, unreadable)).toBe(original);
  });

  it('passes the photo on unchanged when encoding fails, and still frees the picture', async () => {
    const original = file('a.jpg', 3_000_000);
    const close = vi.fn();
    const failing: PhotoTools = {
      decode: () =>
        Promise.resolve({
          width: 4000,
          height: 3000,
          close,
          draw: () => ({ encode: () => Promise.reject(new Error('no memory')) }),
        }),
    };
    expect(await shrinkPhoto(original, failing)).toBe(original);
    expect(close).toHaveBeenCalledOnce();
  });

  it('tries every quality in PHOTO_QUALITIES at most once', async () => {
    let calls = 0;
    const fake = tools({ width: 1600, height: 1200 }, () => {
      calls += 1;
      return PHOTO_TARGET_BYTES * 3;
    });
    await shrinkPhoto(file('a.jpg', 9_000_000), fake);
    expect(calls).toBe(PHOTO_QUALITIES.length);
  });
});

describe('shrinkPhotos', () => {
  it('shrinks every file and keeps the order', async () => {
    const fake = tools({ width: 4000, height: 3000 }, () => 200_000);
    const result = await shrinkPhotos([file('a.jpg', 4_000_000), file('b.png', 4_000_000)], fake);
    expect(result.map((f) => f.name)).toEqual(['a.jpg', 'b.jpg']);
    expect(result.every((f) => f.size === 200_000)).toBe(true);
  });

  it('falls back to the files as chosen without createImageBitmap (as in this test browser)', async () => {
    const chosen = [file('a.jpg', 4_000_000)];
    expect(await shrinkPhotos(chosen)).toEqual(chosen);
  });
});
