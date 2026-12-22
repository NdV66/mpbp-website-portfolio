// Figma: Step card, node 22:35
import type { Meta, StoryObj } from '@storybook/react-vite';
import { StepCard } from './StepCard';

const meta = {
  title: 'Content/StepCard',
  component: StepCard,
  args: {
    number: '01',
    title: 'Free home visit',
    body: 'We measure up, agree the design with you and prepare an individual quote.',
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '25rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StepCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongText: Story = {
  args: {
    title: 'A considerably longer title that has to wrap onto several lines',
    body: 'A long description that keeps going to prove the card grows with its content instead of clipping it, in any language.',
  },
};
