// Not in Figma: the controls of the cookie settings section on the cookie policy page.
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ConsentSettings } from './ConsentSettings';

const meta = {
  title: 'Sections/ConsentSettings',
  component: ConsentSettings,
  args: {
    measurementId: 'G-STORYBOOK0',
    label: 'Analytics cookies',
    status: {
      granted: 'Analytics cookies are on.',
      denied: 'Analytics cookies are off.',
      unset: 'You have not made a choice yet, so analytics cookies are off.',
    },
    acceptLabel: 'Accept analytics cookies',
    rejectLabel: 'Reject analytics cookies',
  },
} satisfies Meta<typeof ConsentSettings>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
