// Figma: Project card, node 22:49
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProjectCard } from './ProjectCard';

const meta = {
  title: 'Content/ProjectCard',
  component: ProjectCard,
  args: {
    title: 'Sash windows, oak',
    meta: 'Henley-on-Thames · Windows',
    photoCaption: 'Photo — project',
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '25rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProjectCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongText: Story = {
  args: {
    title: 'Hand-made sash windows and a matching front door in English oak',
    meta: 'Henley-on-Thames, Oxfordshire · Windows and doors',
  },
};
