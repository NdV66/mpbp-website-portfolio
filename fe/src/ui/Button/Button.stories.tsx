// Figma: Button component set, node 22:17 (Type=Primary 22:4, Accent 22:6, Secondary 22:8, Light 22:10, WhatsApp 22:12)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, type ButtonAsButton, type ButtonVariant } from './Button';

const meta = {
  title: 'Actions/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'accent', 'secondary', 'light', 'whatsapp'],
    },
    icon: { control: 'select', options: [undefined, null, 'arrow', 'whatsapp'] },
    disabled: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
  },
  args: { children: 'Book a free home visit' },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<ButtonAsButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: 'primary' } };
export const Accent: Story = { args: { variant: 'accent' } };
export const Secondary: Story = { args: { variant: 'secondary', children: 'Show more projects' } };
export const Light: Story = {
  args: { variant: 'light', children: 'Get directions' },
  globals: { backgrounds: { value: 'navy' } },
};
export const WhatsApp: Story = {
  args: { variant: 'whatsapp', children: 'Message us on WhatsApp' },
};

export const Disabled: Story = { args: { disabled: true } };
export const FullWidth: Story = { args: { fullWidth: true } };
export const AsLink: Story = {
  render: () => (
    <Button href="#contact" variant="accent">
      Link styled as a button
    </Button>
  ),
};

const variants: ButtonVariant[] = ['primary', 'accent', 'secondary', 'light', 'whatsapp'];

export const AllVariants: Story = {
  // The light variant is meant for stone or navy surfaces (it is invisible on cream).
  globals: { backgrounds: { value: 'stone' } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
      {variants.map((variant) => (
        <Button key={`${variant}-disabled`} variant={variant} disabled>
          {variant} disabled
        </Button>
      ))}
    </div>
  ),
};
