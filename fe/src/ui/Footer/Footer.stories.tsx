// Figma: Footer, nodes 25:325 (desktop) and 27:466 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Footer } from './Footer';

const meta = {
  title: 'Layout/Footer',
  component: Footer,
  parameters: { layout: 'fullscreen' },
  args: {
    logo: { name: 'MPBP', tagline: 'Bespoke Joinery', href: '/' },
    description:
      'MPBP Group Ltd — bespoke timber windows, doors & joinery. Handmade locally for 30+ years.',
    columns: [
      {
        heading: 'Services',
        compact: true,
        items: [
          { label: 'Windows', href: '#windows-doors' },
          { label: 'Doors', href: '#windows-doors' },
          { label: 'Staircases', href: '#services' },
          { label: 'Other services', href: '#services' },
        ],
      },
      {
        heading: 'Showroom',
        items: [
          { label: 'Hennerton Golf Club' },
          { label: 'Wargrave, RG10 8LT' },
          { label: 'Mon–Fri 7:30–16:30' },
          { label: 'Sat 7:30–13:00' },
        ],
      },
      {
        heading: 'Workshop',
        items: [
          { label: 'Example Farm' },
          { label: 'Exampleton, RG1 1AA' },
          { label: 'Mon–Fri 7:30–16:30' },
          { label: 'Sat 7:30–13:00' },
        ],
      },
      {
        heading: 'Contact',
        compact: true,
        items: [
          { label: 'WhatsApp 07700 900123', href: '#' },
          { label: 'Phone 01XXX XXXXXX', href: '#' },
          { label: 'hello@example.com', href: '#' },
          { label: 'Facebook', href: '#', external: true },
        ],
      },
    ],
    legal:
      '© 2026 MPBP Group Ltd · Company no. 01234567 · Registered office: Second Farm, High Road, Exampleton-on-Thames, RG1 1AB · Fully insured',
    legalLinks: [
      { label: 'Privacy policy', href: '#' },
      { label: 'Cookie policy', href: '#' },
      { label: 'Cookie settings', href: '#' },
      { label: 'Terms', href: '#' },
    ],
  },
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
