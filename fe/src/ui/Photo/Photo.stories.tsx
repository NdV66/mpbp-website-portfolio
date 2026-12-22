// Figma: Photo, node 22:23 (placeholder with caption). Hero variant 23:58 (radius 20).
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Photo, type PhotoPlaceholderProps } from './Photo';

// Self-contained sample image so the story works offline.
const sample =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#8a6a4a'/><stop offset='1' stop-color='#d6b78f'/></linearGradient></defs><rect width='800' height='600' fill='url(#g)'/></svg>",
  );

const meta = {
  title: 'Media/Photo',
  component: Photo,
  argTypes: {
    radius: { control: 'select', options: ['none', 'lg', 'xl', '2xl', '3xl'] },
    ratio: { control: 'text' },
  },
  args: { caption: 'Photo — timber sash window' },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '30rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<PhotoPlaceholderProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {};
export const RoundedHero: Story = {
  args: { ratio: '15 / 16', radius: '3xl', caption: 'Photo — finished timber window / front door' },
};
export const ProjectCardRatio: Story = { args: { ratio: '5 / 4', radius: 'xl' } };
export const LongCaption: Story = {
  args: {
    caption:
      'Photo — a very long caption that has to wrap inside narrow frames without overflowing',
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '14rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
};

export const RealImage: Story = {
  render: () => <Photo src={sample} alt="Sample timber tones" radius="xl" />,
};
