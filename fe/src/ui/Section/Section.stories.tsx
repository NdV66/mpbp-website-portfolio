import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack } from '../Stack';
import { Section } from './Section';

const meta = {
  title: 'Layout/Section',
  component: Section,
  argTypes: {
    tone: { control: 'inline-radio', options: ['cream', 'stone', 'paper', 'dark'] },
  },
  args: {
    'aria-label': 'Example section',
    children: (
      <Stack gap={3}>
        <h2>Section heading</h2>
        <p>
          Sections give pages their vertical rhythm: 64 px padding on mobile, 112 px on desktop.
        </p>
      </Stack>
    ),
  },
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cream: Story = { args: { tone: 'cream' } };
export const Stone: Story = { args: { tone: 'stone' } };
export const Paper: Story = { args: { tone: 'paper' } };
export const Dark: Story = { args: { tone: 'dark' } };

export const FullBleed: Story = {
  args: {
    tone: 'stone',
    contained: false,
    children: (
      <p style={{ padding: 'var(--space-4)' }}>No container: content spans the full width.</p>
    ),
  },
};
