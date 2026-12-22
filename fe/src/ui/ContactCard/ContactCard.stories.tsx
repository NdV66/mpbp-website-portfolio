// Figma: Contact — WhatsApp / Phone / Email, nodes 25:296 (desktop) and 27:443 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ContactCard } from './ContactCard';

const meta = {
  title: 'Content/ContactCard',
  component: ContactCard,
  args: { icon: 'whatsapp', label: 'WhatsApp', value: '07700 900123' },
  decorators: [
    (Story) => (
      <div
        style={{
          maxInlineSize: '26.25rem',
          padding: 'var(--space-5)',
          background: 'var(--color-cream)',
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ContactCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PlainText: Story = {};

export const AsLink: Story = { args: { href: 'https://wa.me/447700900123', external: true } };

export const Email: Story = {
  args: {
    icon: 'mail',
    label: 'Email',
    value: 'hello@example.com',
    href: 'mailto:hello@example.com',
  },
};

export const LongValue: Story = {
  args: {
    icon: 'mail',
    label: 'Email',
    value: 'a-very-long-address-for-testing-wrapping@example-company.co.uk',
  },
};
