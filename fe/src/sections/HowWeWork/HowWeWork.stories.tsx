// Figma: How we work, nodes 24:109 (desktop) and 26:352 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { HowWeWork } from './HowWeWork';

const meta = {
  title: 'Sections/HowWeWork',
  component: HowWeWork,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'How we work',
    title: 'From first visit to fitting',
    lead: 'Three simple steps — and you can visit the workshop at any point along the way.',
    steps: [
      {
        title: 'Free home visit',
        body: 'We measure up, agree the design with you and prepare an individual quote.',
      },
      {
        title: 'Made in our workshop',
        body: 'Happy with the quote? A deposit books your slot in our workshop. Then we handmake everything — come and see progress any time.',
      },
      {
        title: 'Fitted at your home',
        body: 'Our own team installs everything. Every product comes with a 5-year guarantee.',
      },
    ],
    timing:
      'Timing depends on the job — windows usually take 8–10 weeks, larger projects like stairs or roofs longer.',
    timingShort:
      'Windows usually take 8–10 weeks; larger projects like stairs or roofs take longer.',
  },
} satisfies Meta<typeof HowWeWork>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
