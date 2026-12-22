// Figma: Header, nodes 23:13 (desktop) and 26:175 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Header } from './Header';

const meta = {
  title: 'Layout/Header',
  component: Header,
  parameters: { layout: 'fullscreen' },
  args: {
    logo: { name: 'MPBP', tagline: 'Bespoke Joinery', href: '/' },
    navLabel: 'Main',
    items: [
      { label: 'Windows & Doors', href: '#windows-doors' },
      { label: 'Other services', href: '#services' },
      { label: 'Projects', href: '#projects' },
      { label: 'How we work', href: '#process' },
      { label: 'Contact', href: '#contact' },
    ],
    cta: { label: 'Book a free visit', href: '#contact' },
    menuLabel: 'Menu',
    skipLink: { label: 'Skip to content', href: '#main' },
  },
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The language switch is not built yet: this is where it will go. */
export const WithActionsSlot: Story = {
  args: { actions: <span style={{ font: 'var(--text-label-font)' }}>EN / PL</span> },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
