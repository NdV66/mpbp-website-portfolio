// Figma: Windows & Doors, nodes 23:95 (desktop) and 26:231 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { WindowsDoors } from './WindowsDoors';

const meta = {
  title: 'Sections/WindowsDoors',
  component: WindowsDoors,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'Our speciality',
    title: 'Windows & Doors',
    lead: 'Made to measure for your home — new builds, extensions and period properties. Every piece is quoted individually, depending on timber, ironmongery, size and condition.',
    leadShort:
      'Made to measure for new builds, extensions and period properties. Every piece is quoted individually.',
    cards: [
      {
        title: 'Timber Windows',
        description: 'Sash, casement and bespoke designs, new or restored.',
        features: [
          'Made to measure in our workshop',
          'Restoration of existing windows',
          'Lead times vary depending on the individual project and window specifications.',
        ],
        link: { label: 'See window projects', href: '#projects' },
        photoCaption: 'Photo — timber sash windows',
      },
      {
        title: 'Timber Doors',
        description: 'Front, back, internal and French doors in solid timber.',
        features: [
          'Choice of timber & ironmongery',
          'Renovation of period doors',
          'Fitted by our own team, with a 5-year guarantee*',
        ],
        link: { label: 'See door projects', href: '#projects' },
        photoCaption: 'Photo — solid timber front door',
      },
    ],
  },
} satisfies Meta<typeof WindowsDoors>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
