// Figma: Filters, desktop 24:169, mobile (scroll) 27:304
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterChips } from './FilterChips';

const meta = {
  title: 'Content/FilterChips',
  component: FilterChips,
  args: {
    label: 'Filter projects by type',
    options: [
      { value: 'all', label: 'All' },
      { value: 'windows', label: 'Windows' },
      { value: 'doors', label: 'Doors' },
      { value: 'stairs', label: 'Stairs' },
      { value: 'other', label: 'Other' },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5) var(--gutter)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const PreselectedDoors: Story = { args: { defaultValue: 'doors' } };
