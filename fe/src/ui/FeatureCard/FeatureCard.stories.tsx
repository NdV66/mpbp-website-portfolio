// Figma: Card — Timber Windows, node 23:102 (desktop), 26:236 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FeatureCard } from './FeatureCard';

const meta = {
  title: 'Content/FeatureCard',
  component: FeatureCard,
  args: {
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
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '36.5rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FeatureCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongText: Story = {
  args: {
    title: 'Bespoke staircases, balustrades and handrails',
    features: [
      'Designed with you and made to measure in our own workshop, from first sketch to fitting',
      'Oak, ash, walnut and painted finishes',
    ],
  },
};
