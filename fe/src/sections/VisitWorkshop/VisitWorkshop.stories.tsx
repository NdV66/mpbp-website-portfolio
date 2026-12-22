// Figma: Visit the workshop, nodes 24:133 (desktop) and 27:279 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { VisitWorkshop } from './VisitWorkshop';

const meta = {
  title: 'Sections/VisitWorkshop',
  component: VisitWorkshop,
  parameters: { layout: 'fullscreen' },
  args: {
    eyebrow: 'Made locally',
    title: 'Come and see your joinery being made',
    lead: 'We’re a local family business. Book a visit to our showroom or workshop and see the craftsmanship for yourself.',
    photoCaption: 'Photo — workshop / craftsman at the bench',
    locationsLabel: 'Where to find us',
    locations: [
      {
        name: 'Showroom',
        address: 'Hennerton Golf Club, Wargrave, RG10 8LT',
        hours: 'Mon–Fri 7:30–16:30 · Sat 7:30–13:00',
      },
      {
        name: 'Workshop',
        address: 'Example Farm, Exampleton, RG1 1AA',
        hours: 'Mon–Fri 7:30–16:30 · Sat 7:30–13:00',
      },
    ],
    cta: { label: 'Arrange a visit', href: '#contact' },
    directions: { label: 'Get directions to the showroom', href: '#directions' },
  },
} satisfies Meta<typeof VisitWorkshop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
