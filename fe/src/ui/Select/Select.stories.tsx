// Figma: Input with chevron, node 25:274
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './Select';

const meta = {
  title: 'Forms/Select',
  component: Select,
  args: {
    'aria-label': 'What do you need?',
    placeholder: 'Choose a service',
    options: [
      { value: 'windows', label: 'Windows' },
      { value: 'doors', label: 'Doors' },
      { value: 'stairs', label: 'Staircases' },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '28rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Chosen: Story = { args: { defaultValue: 'doors' } };
export const Invalid: Story = { args: { 'aria-invalid': true } };
