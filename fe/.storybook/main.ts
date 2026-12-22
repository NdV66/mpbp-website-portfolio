import { realpathSync } from 'node:fs';
import type { StorybookConfig } from '@storybook/react-vite';
import tsconfigPaths from 'vite-tsconfig-paths';

// Windows: terminals (VS Code, Git Bash) often start in `d:\...` while the file system
// reports `D:\...`. Storybook then builds broken story keys (`./D:/repos/...`) and every
// story fails with "importers[path] is not a function". Use the canonical path.
process.chdir(realpathSync.native(process.cwd()));

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
  // Reuse the tsconfig path aliases (@lib, @styles, ...) so stories import like the app.
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: [...(viteConfig.plugins ?? []), tsconfigPaths()],
  }),
};

export default config;
