// Figma: Section head, desktop 23:96 (with lead), 24:165 (with filters), 24:246 (with link); mobile 26:232
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextLink } from '../TextLink';
import { SectionHead } from './SectionHead';

const meta = {
  title: 'Layout/SectionHead',
  component: SectionHead,
  args: { eyebrow: 'Our speciality', title: 'Windows & Doors' },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5) var(--gutter)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SectionHead>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithLead: Story = {
  args: {
    lead: 'Made to measure for your home — new builds, extensions and period properties. Every piece is quoted individually, depending on timber, ironmongery, size and condition.',
  },
};

export const WithLink: Story = {
  args: {
    eyebrow: 'Reviews',
    title: 'What our clients say',
    children: <TextLink href="#reviews">Read more reviews on Google</TextLink>,
  },
};

export const TitleOnly: Story = { args: { eyebrow: '', title: 'Recent projects' } };
