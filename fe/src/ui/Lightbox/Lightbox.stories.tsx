import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lightbox } from './Lightbox';

const picture = (label: string) => ({
  src: `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="gray"/></svg>`,
  )}`,
  alt: label,
  caption: label,
});

const meta = {
  title: 'UI/Lightbox',
  component: Lightbox,
  parameters: { layout: 'fullscreen' },
  args: {
    pictures: [picture('Sash bay windows'), picture('Glazed double doors')],
    index: 0,
    onIndexChange: () => undefined,
    onClose: () => undefined,
    labels: {
      dialog: 'Project photo',
      close: 'Close',
      previous: 'Previous photo',
      next: 'Next photo',
    },
    position: (current: number, total: number) => `${String(current)} of ${String(total)}`,
  },
} satisfies Meta<typeof Lightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};
