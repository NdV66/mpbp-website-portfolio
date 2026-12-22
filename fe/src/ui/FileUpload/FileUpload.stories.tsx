// Figma: Dropzone, node 25:284
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileUpload } from './FileUpload';

const meta = {
  title: 'Forms/FileUpload',
  component: FileUpload,
  args: {
    'aria-label': 'Photos or sketch (optional)',
    prompt: 'Drop files here or click to upload',
    multiple: true,
    accept: 'image/*,.pdf',
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '28rem', padding: 'var(--space-5)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
