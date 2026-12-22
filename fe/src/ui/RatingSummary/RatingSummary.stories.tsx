// Figma: Rating card, in the Reviews section
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextLink } from '@ui/TextLink';
import { RatingSummary } from './RatingSummary';

const meta = {
  title: 'Content/RatingSummary',
  component: RatingSummary,
  args: {
    rating: 5,
    ratingText: '5.0 out of 5 on Google',
    details: 'Based on 13 reviews, November 2026',
    children: <TextLink href="#google">Read our reviews on Google</TextLink>,
  },
  decorators: [
    (Story) => (
      <div
        style={{
          maxInlineSize: '30rem',
          padding: 'var(--space-5)',
          background: 'var(--color-stone)',
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RatingSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Fraction: Story = { args: { rating: 4.6, ratingText: '4.6 out of 5 on Google' } };
