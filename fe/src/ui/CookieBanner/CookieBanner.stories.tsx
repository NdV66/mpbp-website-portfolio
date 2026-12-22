// Not in Figma: drawn on the tokens, in the style of the sticky bar and the form card.
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CookieBanner } from './CookieBanner';

const meta = {
  title: 'Navigation/CookieBanner',
  component: CookieBanner,
  parameters: { layout: 'fullscreen' },
  args: {
    label: 'Cookie choices',
    title: 'Cookies on this website',
    body: 'We would like to use Google Analytics cookies to see which pages are useful. They are optional, and nothing is sent to Google unless you accept.',
    acceptLabel: 'Accept analytics cookies',
    rejectLabel: 'Reject',
    policy: { label: 'Cookie policy', href: '/cookie-policy' },
    onAccept: () => undefined,
    onReject: () => undefined,
  },
} satisfies Meta<typeof CookieBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
