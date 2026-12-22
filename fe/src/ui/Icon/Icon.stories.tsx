import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from './Icon';
import { iconDefinitions, type IconName } from './icons';

const meta = {
  title: 'Foundations/Icon',
  component: Icon,
  parameters: {
    docs: {
      description: {
        component:
          'Stroke icons copied from the Figma file. They use `currentColor`, so they follow the text color. Decorative by default; pass `label` only when the icon stands alone.',
      },
    },
  },
  argTypes: {
    name: { control: 'select', options: Object.keys(iconDefinitions) },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  args: { name: 'arrow' },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const All: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-5)', padding: 'var(--space-5)' }}>
      {(Object.keys(iconDefinitions) as IconName[]).map((name) => (
        <div key={name} style={{ textAlign: 'center' }}>
          <Icon name={name} size="md" />
          <div>{name}</div>
        </div>
      ))}
    </div>
  ),
};

export const InheritsColor: Story = {
  render: () => (
    <div style={{ color: 'var(--color-accent)', padding: 'var(--space-5)' }}>
      <Icon name="arrow" size="md" />
    </div>
  ),
};
