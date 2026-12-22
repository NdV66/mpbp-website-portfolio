// Figma: Reviews, nodes 24:245 (desktop) and 27:347 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import photo from '../../assets/photos/reviews-garden-doors.jpg?url';
import { Reviews } from './Reviews';

const meta = {
  title: 'Sections/Reviews',
  component: Reviews,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'Reviews',
    title: 'Rated by our clients',
    rating: 5,
    ratingText: '5.0 out of 5 on Google',
    details: 'Based on 13 reviews, November 2026',
    link: { label: 'Read our reviews on Google', href: '#google' },
    image: { src: photo, alt: 'Glazed timber doors' },
  },
} satisfies Meta<typeof Reviews>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};
