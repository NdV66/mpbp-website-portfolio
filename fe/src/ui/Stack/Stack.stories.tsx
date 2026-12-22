import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack } from './Stack';

const box = { background: 'var(--color-stone)', padding: 'var(--space-3)' };

const meta = {
  title: 'Layout/Stack',
  component: Stack,
  argTypes: {
    gap: { control: 'select', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
    as: { control: 'inline-radio', options: ['div', 'ul', 'ol', 'article'] },
  },
  args: {
    gap: 4,
    children: [
      <div key="a" style={box}>
        One
      </div>,
      <div key="b" style={box}>
        Two
      </div>,
      <div key="c" style={box}>
        Three
      </div>,
    ],
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LargeGap: Story = { args: { gap: 8 } };

export const AsList: Story = {
  args: {
    as: 'ul',
    children: [
      <li key="a" style={box}>
        First item
      </li>,
      <li key="b" style={box}>
        Second item
      </li>,
    ],
  },
};
