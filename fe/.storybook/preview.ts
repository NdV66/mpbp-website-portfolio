import type { Preview } from '@storybook/react-vite';
import '../src/styles/global.css';
import { buildTokensCss } from '../src/styles/tokens/css';

// Same design tokens the Astro pages get from <TokensStyle />.
const tokens = document.createElement('style');
tokens.dataset['source'] = 'design-tokens';
tokens.textContent = buildTokensCss();
document.head.append(tokens);

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    controls: { matchers: { color: /(background|color)$/i } },
    // Widths of the two designed frames plus the in-between sizes we must also support.
    viewport: {
      options: {
        mobileSmall: { name: 'Mobile 320', styles: { width: '320px', height: '640px' } },
        mobile: { name: 'Mobile 375 (design)', styles: { width: '375px', height: '812px' } },
        tablet: { name: 'Tablet 768', styles: { width: '768px', height: '1024px' } },
        laptop: { name: 'Laptop 1024', styles: { width: '1024px', height: '768px' } },
        desktop: { name: 'Desktop 1440 (design)', styles: { width: '1440px', height: '900px' } },
      },
    },
    backgrounds: {
      options: {
        cream: { name: 'Cream', value: 'var(--color-cream)' },
        stone: { name: 'Stone', value: 'var(--color-stone)' },
        paper: { name: 'Paper', value: 'var(--color-paper)' },
        navy: { name: 'Navy', value: 'var(--color-primary)' },
      },
    },
  },
  initialGlobals: { backgrounds: { value: 'cream' } },
};

export default preview;
