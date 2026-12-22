import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as library from './index';

const uiDir = import.meta.dirname;
const components = readdirSync(uiDir).filter((entry) => statSync(join(uiDir, entry)).isDirectory());
const barrel = readFileSync(join(uiDir, 'index.ts'), 'utf8');

describe('component library conventions', () => {
  it('has components to check', () => {
    expect(components.length).toBeGreaterThan(20);
  });

  describe.each(components)('%s', (name) => {
    it.each([
      ['component', `${name}.tsx`],
      ['unit test', `${name}.test.tsx`],
      ['story', `${name}.stories.tsx`],
      ['index', 'index.ts'],
    ])('has its %s file', (_label, file) => {
      expect(existsSync(join(uiDir, name, file))).toBe(true);
    });

    it('is re-exported from the library barrel', () => {
      expect(barrel).toContain(`export * from './${name}';`);
    });

    it('exports a component named like its folder', () => {
      expect(typeof (library as Record<string, unknown>)[name]).toBe('function');
    });
  });

  it('keeps the barrel sorted and free of unknown folders', () => {
    const exported = [...barrel.matchAll(/from '\.\/(\w+)'/g)].map((match) => match[1]);
    expect(exported).toEqual([...exported].sort());
    expect(exported.sort()).toEqual([...components].sort());
  });
});
