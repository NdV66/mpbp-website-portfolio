// Figma: Other services, nodes 23:156 (desktop) and 26:290 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { OtherServices } from './OtherServices';

const meta = {
  title: 'Sections/OtherServices',
  component: OtherServices,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'More of what we do',
    title: 'Other services',
    lead: 'Beyond windows and doors, our workshop handles bespoke joinery of all kinds.',
    carouselLabel: 'Other services, scrolling list',
    services: [
      {
        title: 'Staircases',
        description: 'Bespoke stairs in oak and other timbers.',
        photoCaption: 'Staircase photo',
      },
      {
        title: 'Wardrobes & furniture',
        description: 'Fitted wardrobes and made-to-measure pieces.',
        photoCaption: 'Wardrobe photo',
      },
      {
        title: 'Porches & conservatories',
        description: 'Timber porches, extensions, conservatories.',
        photoCaption: 'Porch photo',
      },
      {
        title: 'Restoration',
        description: 'Renovating original windows, doors and joinery.',
        photoCaption: 'Restoration photo',
      },
      {
        title: 'Roofs & chimneys',
        description: 'Roof and chimney replacement.',
        photoCaption: 'Roof photo',
      },
    ],
  },
} satisfies Meta<typeof OtherServices>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
