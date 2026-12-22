// Figma: Contact, nodes 25:247 (desktop) and 27:403 (mobile)
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Contact } from './Contact';

const field = (label: string, placeholder: string) => ({ label, placeholder });

const meta = {
  title: 'Sections/Contact',
  component: Contact,
  parameters: { layout: 'fullscreen' },
  args: {
    form: {
      locale: 'en',
      label: 'Enquiry form',
      head: {
        eyebrow: 'Get in touch',
        title: 'Book your free visit',
        lead: 'Tell us a little about your project and we’ll get back to you to arrange a visit.',
      },
      fields: {
        name: field('Name', 'Your name'),
        phone: field('Phone (or email)', '07…'),
        email: field('Email (or phone)', 'you@example.com'),
        postcode: field('Postcode', 'e.g. RG1 1AA'),
        service: {
          label: 'What do you need?',
          placeholder: 'Choose a service',
          options: [
            { value: 'windows', label: 'Windows' },
            { value: 'doors', label: 'Doors' },
            { value: 'staircases', label: 'Staircases' },
            { value: 'other', label: 'Something else' },
          ],
        },
        message: field(
          'Tell us about your project',
          'Sizes, timber, number of windows or doors, timing…',
        ),
        upload: {
          label: 'Photos or sketch (optional)',
          prompt: 'Drop files here or click to upload',
          promptShort: 'Add photos or a sketch',
        },
      },
      consent: 'I agree to the processing of my data to handle this enquiry.',
      submit: 'Send enquiry',
      replyNote: 'We usually reply within 1 working day.',
    },
    directLabel: 'Contact details',
    direct: [
      {
        icon: 'whatsapp',
        label: 'WhatsApp',
        value: '07700 900123',
        href: 'https://wa.me/447700900123',
        external: true,
      },
      { icon: 'phone', label: 'Phone', value: '01XXX XXXXXX' },
      {
        icon: 'mail',
        label: 'Email',
        value: 'hello@example.com',
        href: 'mailto:hello@example.com',
      },
    ],
    find: {
      title: 'Find us',
      places: [
        {
          name: 'Showroom',
          address: 'Hennerton Golf Club, Wargrave, RG10 8LT',
          directions: {
            label: 'Get directions to the showroom',
            href: 'https://maps.example/showroom',
          },
        },
        {
          name: 'Workshop',
          address: 'Example Farm, High Road, Exampleton, RG1 1AA',
        },
      ],
    },
  },
} satisfies Meta<typeof Contact>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
};
