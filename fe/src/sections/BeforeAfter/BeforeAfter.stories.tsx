import type { Meta, StoryObj } from '@storybook/react-vite';
import doorAfter from '../../assets/photos/before-after-door-after.jpg';
import doorBefore from '../../assets/photos/before-after-door-before.jpg';
import { BeforeAfterGallery } from './BeforeAfter';

const before = { src: doorBefore.src, alt: 'Front door before the work' };
const after = { src: doorAfter.src, alt: 'Front door after the work' };

const meta = {
  title: 'Sections/BeforeAfter',
  component: BeforeAfterGallery,
  parameters: { layout: 'fullscreen' },
  args: {
    locale: 'en',
    eyebrow: 'Before and after',
    title: 'What a difference',
    lead: 'A few jobs as we found them and as we left them.',
    beforeLabel: 'Before',
    afterLabel: 'After',
    stories: [
      {
        id: 'door',
        title: 'Stained glass front door',
        description: 'Worn paint, now finished in gloss black.',
        before,
        after,
        enlargeLabel: 'See all photos: stained glass front door',
        pictures: [
          { ...before, caption: 'Before' },
          { ...after, caption: 'After' },
        ],
      },
    ],
  },
} satisfies Meta<typeof BeforeAfterGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};
