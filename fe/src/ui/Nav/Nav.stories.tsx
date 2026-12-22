// Figma: header Nav, node 23:20
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Nav } from './Nav';

const meta = {
  title: 'Layout/Nav',
  component: Nav,
  args: {
    label: 'Main',
    items: [
      { label: 'Windows & Doors', href: '#windows-doors' },
      { label: 'Other services', href: '#services' },
      { label: 'Projects', href: '#projects' },
      { label: 'How we work', href: '#process' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Nav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Row: Story = {};

export const Column: Story = {
  args: { orientation: 'column' },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '20rem' }}>
        <Story />
      </div>
    ),
  ],
};
