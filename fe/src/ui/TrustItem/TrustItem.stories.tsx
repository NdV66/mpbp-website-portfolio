// Figma: Trust item, node 22:29
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrustItem } from './TrustItem';

const meta = {
  title: 'Content/TrustItem',
  component: TrustItem,
  args: { children: '30+ years’ experience' },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TrustItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
