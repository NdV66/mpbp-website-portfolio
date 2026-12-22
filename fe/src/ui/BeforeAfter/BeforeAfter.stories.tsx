import type { Meta, StoryObj } from '@storybook/react-vite';
import doorAfter from '../../assets/photos/before-after-door-after.jpg';
import doorBefore from '../../assets/photos/before-after-door-before.jpg';
import { BeforeAfter } from './BeforeAfter';

const meta = {
  title: 'UI/BeforeAfter',
  component: BeforeAfter,
  args: {
    before: { src: doorBefore.src, alt: 'Front door before the work' },
    after: { src: doorAfter.src, alt: 'Front door after the work' },
    beforeLabel: 'Before',
    afterLabel: 'After',
  },
} satisfies Meta<typeof BeforeAfter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Clickable: Story = {
  args: { enlarge: { label: 'See all photos', onClick: () => undefined } },
};
