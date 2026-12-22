// Figma: Trust bar, nodes 23:69 (desktop) and 26:205 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrustBar } from './TrustBar';

const meta = {
  title: 'Sections/TrustBar',
  component: TrustBar,
  parameters: { layout: 'fullscreen' },
  args: {
    items: [
      '30+ years’ experience',
      'Handmade in our local workshop',
      'Free initial visit & quote',
      '5-year product guarantee',
      'Fully insured',
    ],
  },
} satisfies Meta<typeof TrustBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
