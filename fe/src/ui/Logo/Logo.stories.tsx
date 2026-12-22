// Figma: Logo, node 37:461 (Theme=Light 22:71, Theme=Dark 37:449). Temporary wordmark until the client supplies a logo.
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Logo, type LogoAsBlock } from './Logo';

const meta = {
  title: 'Foundations/Logo',
  component: Logo,
  argTypes: { theme: { control: 'inline-radio', options: ['light', 'dark'] } },
  args: { name: 'MPBP', tagline: 'Bespoke Joinery' },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<LogoAsBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = { args: { theme: 'light' } };
export const Dark: Story = {
  args: { theme: 'dark' },
  globals: { backgrounds: { value: 'navy' } },
};
export const AsLink: Story = {
  render: (args) => <Logo href="/" name={args.name} tagline={args.tagline} />,
};
