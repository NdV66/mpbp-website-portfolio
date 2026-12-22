// Figma: Areas we cover, nodes 25:212 (desktop) and 27:370 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Areas } from './Areas';

const meta = {
  title: 'Sections/Areas',
  component: Areas,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'Where we work',
    title: 'Serving Berkshire, Oxfordshire, Hampshire & Buckinghamshire',
    lead: 'From our base near Henley-on-Thames we cover homes across the Thames Valley and beyond.',
    countiesLabel: 'Counties we cover',
    counties: ['Berkshire', 'Oxfordshire', 'Hampshire', 'Buckinghamshire'],
    map: {
      label: 'Map of the areas we cover: Berkshire, Oxfordshire, Hampshire and Buckinghamshire',
      names: {
        oxfordshire: 'Oxfordshire',
        berkshire: 'Berkshire',
        hampshire: 'Hampshire',
        buckinghamshire: 'Buckinghamshire',
      },
      places: { base: 'Showroom & workshop', oxford: 'Oxford' },
    },
  },
} satisfies Meta<typeof Areas>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
