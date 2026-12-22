// Figma: Area chip, node 22:66
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AreaChip } from './AreaChip';

const meta = {
  title: 'Content/AreaChip',
  component: AreaChip,
  args: { children: 'Berkshire' },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AreaChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Group: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
      {['Berkshire', 'Oxfordshire'].map((area) => (
        <AreaChip key={area}>{area}</AreaChip>
      ))}
    </div>
  ),
};
