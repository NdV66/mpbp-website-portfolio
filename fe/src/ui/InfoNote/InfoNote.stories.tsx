// Figma: Timing note, nodes 24:128 (desktop) and 26:368 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { InfoNote } from './InfoNote';

const meta = {
  title: 'Content/InfoNote',
  component: InfoNote,
  args: {
    icon: 'clock',
    children:
      'Timing depends on the job — windows usually take 8–10 weeks, larger projects like stairs or roofs longer.',
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5)', background: 'var(--color-paper)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InfoNote>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Short: Story = { args: { children: 'Windows usually take 8–10 weeks.' } };

export const WithoutIcon: Story = {
  render: ({ children }) => <InfoNote>{children}</InfoNote>,
};
