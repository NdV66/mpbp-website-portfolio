// Figma: Projects, nodes 24:164 (desktop) and 27:300 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Projects } from './Projects';

const sample = [
  ['sash', 'windows', 'Sash windows, oak', 'Henley-on-Thames  ·  Windows'],
  ['door', 'doors', 'Front door, solid oak', 'Wargrave  ·  Doors'],
  ['stairs', 'stairs', 'Staircase model 200, oak', 'Reading  ·  Stairs'],
  ['casement', 'windows', 'Casement windows, hardwood', 'Marlow  ·  Windows'],
  ['porch', 'other', 'Timber porch', 'Exampleton  ·  Porches'],
  ['french', 'doors', 'French doors, oak', 'Oxford  ·  Doors'],
  ['painted', 'windows', 'Sash windows, painted', 'Goring  ·  Windows'],
  ['glass', 'stairs', 'Open staircase, glass balustrade', 'Henley-on-Thames  ·  Stairs'],
  ['wardrobes', 'other', 'Fitted wardrobes', 'Marlow  ·  Wardrobes'],
] as const;

const meta = {
  title: 'Sections/Projects',
  component: Projects,
  parameters: { layout: 'fullscreen' },
  args: {
    locale: 'en',
    eyebrow: 'Our work',
    title: 'Recent projects',
    filterLabel: 'Filter projects by type',
    filters: [
      { value: 'all', label: 'All' },
      { value: 'windows', label: 'Windows' },
      { value: 'doors', label: 'Doors' },
      { value: 'stairs', label: 'Stairs' },
      { value: 'other', label: 'Other' },
    ],
    items: sample.map(([id, category, title, projectMeta]) => ({
      id,
      category,
      title,
      meta: projectMeta,
      photoCaption: `Photo — ${title.toLowerCase()}`,
    })),
    showMoreLabel: 'Show more projects',
  },
} satisfies Meta<typeof Projects>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
