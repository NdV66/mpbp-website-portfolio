// The 404 page (no Figma frame, drawn on tokens).
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NotFound } from './NotFound';

const meta = {
  title: 'Sections/NotFound',
  component: NotFound,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Page not found',
    lead: 'The page you were looking for does not exist or has moved.',
    home: { label: 'Back to the home page', href: '/' },
    contact: { label: 'Contact us', href: '/#contact' },
  },
} satisfies Meta<typeof NotFound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};
