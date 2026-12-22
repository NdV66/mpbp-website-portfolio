import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Contact, type ContactProps } from './Contact';

const field = (label: string, placeholder: string) => ({ label, placeholder });

const props: ContactProps = {
  form: {
    locale: 'en',
    label: 'Enquiry form',
    head: { eyebrow: 'Get in touch', title: 'Book your free visit', lead: 'Tell us a little.' },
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
        ],
      },
      message: field('Tell us about your project', 'Sizes, timber…'),
      upload: {
        label: 'Photos or sketch (optional)',
        prompt: 'Drop files here',
        promptShort: 'Add photos',
      },
    },
    consent: 'I agree to the processing of my data.',
    submit: 'Send enquiry',
    replyNote: 'We usually reply within 1 working day.',
  },
  directLabel: 'Contact details',
  direct: [
    { icon: 'phone', label: 'Phone', value: '01234 567890' },
    { icon: 'mail', label: 'Email', value: 'a@b.co', href: 'mailto:a@b.co' },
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
};

describe('Contact', () => {
  it('is a region named by its heading, anchored for the call-to-action links', () => {
    render(<Contact {...props} />);
    expect(screen.getByRole('region', { name: 'Book your free visit' })).toHaveAttribute(
      'id',
      'contact',
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Book your free visit' }),
    ).toBeInTheDocument();
  });

  it('has a named form with every field labelled', () => {
    render(<Contact {...props} />);
    const form = screen.getByRole('form', { name: 'Enquiry form' });
    for (const label of [
      'Name',
      'Phone (or email)',
      'Email (or phone)',
      'Postcode',
      'Tell us about your project',
    ]) {
      expect(within(form).getByLabelText(label)).toBeInTheDocument();
    }
    expect(within(form).getByRole('combobox', { name: 'What do you need?' })).toBeInTheDocument();
    expect(within(form).getByLabelText('Photos or sketch (optional)')).toHaveAttribute(
      'type',
      'file',
    );
    expect(
      within(form).getByRole('checkbox', { name: 'I agree to the processing of my data.' }),
    ).toBeInTheDocument();
  });

  it('helps browsers and phones with input types and autocomplete', () => {
    render(<Contact {...props} />);
    expect(screen.getByLabelText('Email (or phone)')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Email (or phone)')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Phone (or email)')).toHaveAttribute('type', 'tel');
    expect(screen.getByLabelText('Postcode')).toHaveAttribute('autocomplete', 'postal-code');
    expect(screen.getByLabelText('Name')).toHaveAttribute('autocomplete', 'name');
  });

  it('lets the user type, choose and send without the page reloading', async () => {
    render(<Contact {...props} />);
    await userEvent.type(screen.getByLabelText('Name'), 'Ada');
    await userEvent.selectOptions(screen.getByRole('combobox'), 'doors');
    expect(screen.getByLabelText('Name')).toHaveValue('Ada');
    expect(screen.getByRole('combobox')).toHaveValue('doors');
    await userEvent.click(screen.getByRole('button', { name: 'Send enquiry' }));
    expect(screen.getByLabelText('Name')).toHaveValue('Ada');
  });

  it('shows the reply note and a named list of direct contact cards', () => {
    render(<Contact {...props} />);
    expect(screen.getByText('We usually reply within 1 working day.')).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Contact details' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getByRole('link', { name: 'Email a@b.co' })).toHaveAttribute(
      'href',
      'mailto:a@b.co',
    );
  });

  it('carries both lengths of the upload prompt and shows the way to us', () => {
    render(<Contact {...props} />);
    expect(screen.getByText('Drop files here')).toBeInTheDocument();
    expect(screen.getByText('Add photos')).toBeInTheDocument();
    const find = screen.getByRole('region', { name: 'Find us' });
    expect(
      within(find).getByRole('link', { name: 'Get directions to the showroom' }),
    ).toHaveAttribute('href', 'https://maps.example/showroom');
    expect(within(find).getAllByRole('link')).toHaveLength(1);
    expect(
      within(find).getByText('Example Farm, High Road, Exampleton, RG1 1AA'),
    ).toBeInTheDocument();
  });
});
