// Figma: Service card, node 22:39
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ServiceCard } from './ServiceCard';

const meta = {
  title: 'Content/ServiceCard',
  component: ServiceCard,
  args: {
    title: 'Staircases',
    description: 'Bespoke stairs in oak and other timbers.',
    photoCaption: 'Photo — staircase',
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '14.5rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ServiceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongText: Story = {
  args: {
    title: 'Conservatories and orangeries',
    description: 'A longer description that wraps over several lines to check the layout holds.',
  },
};
