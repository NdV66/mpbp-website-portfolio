// Figma: Form card fields, node 25:248
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../Input';
import { Field } from './Field';

const meta = {
  title: 'Forms/Field',
  component: Field,
  args: {
    label: 'Name',
    children: (control) => <Input {...control} placeholder="Your full name" />,
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '28rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHint: Story = { args: { hint: 'As it appears on your door bell.' } };

export const WithError: Story = {
  args: { label: 'Email', error: 'Enter an email address like you@example.com' },
};

export const Required: Story = { args: { required: true } };
