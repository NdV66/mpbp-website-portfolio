import type { Meta, StoryObj } from '@storybook/react-vite';
import { ServiceAreaMap } from './ServiceAreaMap';

const meta = {
  title: 'Media/ServiceAreaMap',
  component: ServiceAreaMap,
  args: {
    label: 'Map of the areas we cover: Berkshire, Oxfordshire, Hampshire and Buckinghamshire',
    names: {
      oxfordshire: 'Oxfordshire',
      berkshire: 'Berkshire',
      hampshire: 'Hampshire',
      buckinghamshire: 'Buckinghamshire',
    },
    places: { base: 'Showroom & workshop', oxford: 'Oxford' },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '36.25rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ServiceAreaMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tall: Story = {
  decorators: [
    (Story) => (
      <div style={{ ['--map-block-size' as string]: '30rem' }}>
        <Story />
      </div>
    ),
  ],
};
