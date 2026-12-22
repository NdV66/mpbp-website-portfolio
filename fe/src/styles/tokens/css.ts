import { colors } from './colors';
import { breakpoints, containerMax, gutter, headerHeight, sectionPaddingY, zIndex } from './layout';
import { durations, easings } from './motion';
import { radii } from './radii';
import { shadows } from './shadows';
import { spaceName, spacing } from './spacing';
import { fontFamilies, fontWeights, textSize, textStyles } from './typography';

const ROOT_FONT_SIZE_PX = 16;

const kebab = (value: string): string => value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

type Entry = readonly [name: string, value: string];

/** Every CSS custom property the design system exposes, in declaration order. */
export function buildTokenEntries(): Entry[] {
  const entries: Entry[] = [];

  for (const [key, value] of Object.entries(colors)) {
    entries.push([`--color-${kebab(key)}`, value]);
  }
  for (const [key, value] of Object.entries(fontFamilies)) {
    entries.push([`--font-${kebab(key)}`, value]);
  }
  for (const [key, value] of Object.entries(fontWeights)) {
    entries.push([`--weight-${kebab(key)}`, String(value)]);
  }

  for (const [key, style] of Object.entries(textStyles)) {
    const name = `--text-${kebab(key)}`;
    entries.push(
      [`${name}-family`, `var(--font-${style.family})`],
      [`${name}-weight`, `var(--weight-${style.weight})`],
      [`${name}-size`, textSize(style)],
      [`${name}-line-height`, String(style.lineHeight)],
      [`${name}-letter-spacing`, `${style.letterSpacing}em`],
      [`${name}-transform`, 'uppercase' in style ? 'uppercase' : 'none'],
      // Ready-made `font` shorthand: font: var(--text-<name>-font);
      [
        `${name}-font`,
        `${'italic' in style ? 'italic ' : ''}var(${name}-weight) var(${name}-size) / var(${name}-line-height) var(${name}-family)`,
      ],
    );
  }

  for (const [key, value] of Object.entries(spacing)) {
    entries.push([`--space-${spaceName(key)}`, value]);
  }
  for (const [key, value] of Object.entries(radii)) {
    entries.push([`--radius-${key}`, value]);
  }

  for (const [key, value] of Object.entries(shadows)) {
    entries.push([`--shadow-${kebab(key)}`, value]);
  }
  for (const [key, value] of Object.entries(durations)) {
    entries.push([`--duration-${kebab(key)}`, value]);
  }
  for (const [key, value] of Object.entries(easings)) {
    entries.push([`--ease-${kebab(key)}`, value]);
  }

  for (const [key, value] of Object.entries(zIndex)) {
    entries.push([`--z-${kebab(key)}`, String(value)]);
  }

  entries.push(
    ['--container-max', containerMax],
    ['--header-height', headerHeight.mobile],
    ['--header-height-desktop', headerHeight.desktop],
    ['--gutter', gutter],
    ['--section-padding-y', sectionPaddingY],
  );
  for (const [key, px] of Object.entries(breakpoints)) {
    entries.push([`--breakpoint-${key}`, `${px / ROOT_FONT_SIZE_PX}rem`]);
  }

  return entries;
}

/** Renders all tokens as a single `:root` rule. */
export function buildTokensCss(): string {
  const body = buildTokenEntries()
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
  return `:root {\n${body}\n}\n`;
}
