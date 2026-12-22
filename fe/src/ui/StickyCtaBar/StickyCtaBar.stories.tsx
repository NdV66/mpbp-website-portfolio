// Figma: Sticky CTA bar, node 27:496 (mobile frame only)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { StickyCtaBar } from './StickyCtaBar';

const meta = {
  title: 'Navigation/StickyCtaBar',
  component: StickyCtaBar,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  args: {
    label: 'Quick contact',
    whatsapp: { label: 'Chat on WhatsApp', href: 'https://wa.me/447000000000' },
    call: { label: 'Call us', href: 'tel:+441234567890' },
    cta: { label: 'Book a free visit', href: '#contact' },
  },
} satisfies Meta<typeof StickyCtaBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutPhone: Story = { args: { call: undefined } };
