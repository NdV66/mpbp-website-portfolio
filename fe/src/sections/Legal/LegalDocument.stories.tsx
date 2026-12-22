// Text pages: privacy policy, cookie policy, terms (drafts) (no Figma frame, drawn on tokens).
import type { Meta, StoryObj } from '@storybook/react-vite';
import { LegalDocument } from './LegalDocument';

const meta = {
  title: 'Sections/LegalDocument',
  component: LegalDocument,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Privacy policy',
    lead: 'How we use the personal details you give us, for example in the enquiry form.',
    note: 'This is a draft that has not yet been checked by a solicitor. It may change before the website goes live.',
    updated: 'Draft of 6 December 2026',
    questions: 'Questions? Email hello@example.com.',
    backLink: { label: 'Back to the home page', href: '/' },
  },
} satisfies Meta<typeof LegalDocument>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSections: Story = {
  args: {
    title: 'Cookie policy',
    lead: 'Which cookies and similar technologies this website uses, and how to change your choices.',
    sections: [
      {
        id: 'what',
        heading: 'What cookies are',
        body: 'Cookies are small text files that a website stores on your device.\n\nSome are essential; others are optional and need your permission first.',
      },
      {
        id: 'analytics',
        heading: 'Analytics, only with your consent',
        body: 'If you accept analytics cookies we use Google Analytics. It sets these cookies:',
        list: '_ga: tells the visits of different visitors apart. Kept for up to 2 years.\n_ga_ followed by our measurement ID: keeps track of a visit.',
        after: 'Google processes this information under its own privacy terms.',
        link: { label: 'Read the privacy policy', href: '/privacy-policy' },
      },
    ],
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};
