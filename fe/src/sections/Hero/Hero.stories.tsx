// Figma: Hero, nodes 23:33 (desktop) and 26:187 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Hero } from './Hero';

const meta = {
  title: 'Sections/Hero',
  component: Hero,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'Bespoke joinery · Berks, Oxon, Bucks & Hants',
    eyebrowShort: 'Joinery · Thames Valley & Hants',
    title: 'Timber windows & doors, handmade locally',
    lead: '30+ years of craftsmanship. Every window and door is made by hand in our own workshop in Exampleton — and you’re welcome to come and see yours being made.',
    leadShort:
      '30+ years of craftsmanship. Every window and door is made by hand in our own workshop in Exampleton — come and see yours being made.',
    primaryCta: { label: 'Book a free home visit', href: '#contact' },
    whatsappCta: { label: 'Message us on WhatsApp', href: '#whatsapp' },
    perks: ['Free, no-obligation quote', '5-year guarantee'],
    photoCaption: 'Photo — finished timber window / front door',
    badge: {
      value: '30+',
      title: 'years at the bench',
      caption: 'Made in Exampleton, Oxfordshire',
    },
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
