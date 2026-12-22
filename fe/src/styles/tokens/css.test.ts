import { describe, expect, it } from 'vitest';
import { colors } from './colors';
import { buildTokenEntries, buildTokensCss } from './css';
import { radii } from './radii';
import { spaceName, spacing } from './spacing';
import { textStyles } from './typography';

const entries = new Map(buildTokenEntries());

describe('buildTokenEntries', () => {
  it('has unique, kebab-case custom property names', () => {
    const names = buildTokenEntries().map(([name]) => name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^--[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('exposes every brand color', () => {
    for (const [key, value] of Object.entries(colors)) {
      const name = `--color-${key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;
      expect(entries.get(name)).toBe(value);
    }
    expect(entries.get('--color-primary')).toBe('#1f2a3a');
    expect(entries.get('--color-on-dark-muted')).toBe('#b3bac6');
  });

  it('exposes stacking layers', () => {
    expect(entries.get('--z-header')).toBe('100');
    expect(Number(entries.get('--z-skip-link'))).toBeGreaterThan(Number(entries.get('--z-header')));
  });

  it('exposes the sticky header height for the scroll offset', () => {
    expect(entries.get('--header-height')).toBe('4.3125rem');
    expect(entries.get('--header-height-desktop')).toBe('6.125rem');
  });

  it('exposes the sticky bar layer below the header', () => {
    expect(Number(entries.get('--z-cta-bar'))).toBeLessThan(Number(entries.get('--z-header')));
  });

  it('puts the cookie banner over the sticky bar and under the header', () => {
    expect(Number(entries.get('--z-consent'))).toBeGreaterThan(Number(entries.get('--z-cta-bar')));
    expect(Number(entries.get('--z-consent'))).toBeLessThan(Number(entries.get('--z-header')));
  });

  it('exposes the card shadow', () => {
    expect(entries.get('--shadow-card')).toMatch(/^0 /);
  });

  it('exposes motion tokens', () => {
    expect(entries.get('--duration-fast')).toBe('150ms');
    expect(entries.get('--ease-standard')).toMatch(/^cubic-bezier\(/);
  });

  it('exposes every spacing and radius step', () => {
    for (const key of Object.keys(spacing)) {
      expect(entries.has(`--space-${spaceName(key)}`)).toBe(true);
    }
    expect(entries.get('--space-2-5')).toBe('0.625rem');
    for (const key of Object.keys(radii)) expect(entries.has(`--radius-${key}`)).toBe(true);
  });

  it('exposes every property for every text style', () => {
    for (const key of Object.keys(textStyles)) {
      const base = `--text-${key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;
      for (const property of [
        'family',
        'weight',
        'size',
        'line-height',
        'letter-spacing',
        'transform',
        'font',
      ]) {
        expect(entries.has(`${base}-${property}`), `${base}-${property}`).toBe(true);
      }
    }
  });

  it('uses fluid sizes for ranged styles and fixed sizes otherwise', () => {
    expect(entries.get('--text-display-size')).toMatch(/^clamp\(/);
    expect(entries.get('--text-body-size')).toBe('1rem');
  });

  it('builds a font shorthand, italic only where the style is italic', () => {
    expect(entries.get('--text-quote-font')).toMatch(/^italic var\(--text-quote-weight\)/);
    expect(entries.get('--text-body-font')).toMatch(/^var\(--text-body-weight\)/);
    expect(entries.get('--text-eyebrow-transform')).toBe('uppercase');
    expect(entries.get('--text-body-transform')).toBe('none');
  });

  it('uses percent-based letter spacing converted to em', () => {
    expect(entries.get('--text-h2-letter-spacing')).toBe('-0.0075em');
    expect(entries.get('--text-eyebrow-letter-spacing')).toBe('0.12em');
  });

  it('only references custom properties that exist', () => {
    for (const [name, value] of entries) {
      for (const [, ref] of value.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
        expect(entries.has(ref ?? ''), `${name} -> ${ref}`).toBe(true);
      }
    }
  });
});

describe('buildTokensCss', () => {
  it('wraps all tokens in one :root rule', () => {
    const css = buildTokensCss();
    expect(css.startsWith(':root {\n')).toBe(true);
    expect(css.trimEnd().endsWith('}')).toBe(true);
    expect(css).toContain('--color-accent: #b5543a;');
    expect(css.match(/:root/g)).toHaveLength(1);
  });
});
