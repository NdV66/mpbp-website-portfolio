// Figma: Input (multi-line), node 25:280
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './Textarea';

const meta = {
  title: 'Forms/Textarea',
  component: Textarea,
  args: {
    'aria-label': 'Tell us about your project',
    placeholder: 'Sizes, timber, number of windows or doors, timing…',
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '28rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { 'aria-invalid': true } };
