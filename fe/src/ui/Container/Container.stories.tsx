import type { Meta, StoryObj } from '@storybook/react-vite';
import { Container } from './Container';

const meta = {
  title: 'Layout/Container',
  component: Container,
  parameters: {
    docs: {
      description: {
        component:
          'Centres content in the page column: 1200 px max width, fluid side gutters (20 px on mobile, 120 px on the 1440 design).',
      },
    },
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <div style={{ background: 'var(--color-stone)', padding: 'var(--space-5)' }}>
        Content inside the container. Resize the viewport to see the gutters change.
      </div>
    ),
  },
};
