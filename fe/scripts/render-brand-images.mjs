// Draws the favicons and the link-preview picture into public/ from the door mark and the colour
// tokens. Run after changing either, from fe/: node scripts/render-brand-images.mjs
// Temporary, like the text logo: the final logo replaces them. No text on purpose.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { colors } from '../src/styles/tokens/colors.ts';

const output = new URL('../public/', import.meta.url);

/** The shapes of src/ui/Logo/DoorMark.tsx, in a 30 x 41 box. */
const door = (stroke, threshold) => `
  <g fill="none" stroke="${stroke}">
    <path d="M1.5625 37.8939V14.9091C1.5625 11.3668 2.97823 7.96968 5.49825 5.46493C8.01827 2.96018 11.4362 1.55303 15 1.55303C18.5638 1.55303 21.9817 2.96018 24.5017 5.46493C27.0218 7.96968 28.4375 11.3668 28.4375 14.9091V37.8939" stroke-width="3"/>
    <path d="M1.5625 14.9091H28.4375" stroke-width="2.5"/>
    <path d="M15 14.2879V2.48485M24.0625 5.90152L15 14.2879L5.9375 5.90152" stroke-width="1.5"/>
    <path d="M15 15.5303V37.8939" stroke-width="2"/>
    <path d="M5.46875 19.1023H11.4062V34.322H5.46875V19.1023Z" stroke-width="1.5"/>
    <path d="M18.5938 19.1023H24.5312V34.322H18.5938V19.1023Z" stroke-width="1.5"/>
  </g>
  <path d="M30 37.8939H0V40.3788H30V37.8939Z" fill="${threshold}"/>`;

/** A square icon: the door on cream, in a 48 box with the given corner radius. */
const icon = (corner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="${corner}" fill="${colors.cream}"/><g transform="translate(9 3.8)">${door(colors.primary, colors.accent)}</g></svg>`;

const share = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${colors.primary}"/>
  <rect x="40" y="40" width="1120" height="550" fill="none" stroke="${colors.accent}" stroke-width="3"/>
  <g transform="translate(450 110) scale(10)">${door(colors.cream, colors.accent)}</g>
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();

async function png(svg, width, height) {
  await page.setViewportSize({ width, height });
  await page.setContent(
    `<style>*{margin:0}svg{display:block;width:${width}px;height:${height}px}</style>${svg}`,
  );
  return page.screenshot({ omitBackground: true });
}

/** An .ico file holding one PNG image. */
function ico(image, size) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // number of images
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(image.length, 14);
  header.writeUInt32LE(header.length, 18); // where the image starts
  return Buffer.concat([header, image]);
}

const files = {
  'favicon.svg': `${icon(8)}\n`,
  'favicon.ico': ico(await png(icon(8), 32, 32), 32),
  // Phones round the corners of these themselves.
  'apple-touch-icon.png': await png(icon(0), 180, 180),
  'icon-192.png': await png(icon(0), 192, 192),
  'icon-512.png': await png(icon(0), 512, 512),
  'og-image.png': await png(share, 1200, 630),
};
await mkdir(output, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  await writeFile(new URL(name, output), content);
}
await browser.close();
