import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AttachmentRejected, type Enquiry } from '@lib/enquiry';
import { ContactForm, type ContactFormProps } from './ContactForm';

const field = (label: string, placeholder: string) => ({ label, placeholder });

const props: ContactFormProps = {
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
  titleId: 'contact-title',
};

const user = userEvent.setup({ applyAccept: false });

const send = () => user.click(screen.getByRole('button', { name: /Send enquiry|Sending/ }));
const input = (label: string) => screen.getByLabelText(label);

async function fillValid(overrides: Partial<Record<string, string | undefined>> = {}) {
  const values: Record<string, string | undefined> = {
    Name: 'Ada Lovelace',
    'Phone (or email)': '07700 900123',
    'Email (or phone)': 'ada@example.com',
    Postcode: 'rg11aa',
    ...overrides,
  };
  for (const [label, value] of Object.entries(values)) {
    if (value !== undefined) await user.type(input(label), value);
  }
  await user.selectOptions(screen.getByRole('combobox'), 'windows');
  await user.click(screen.getByRole('checkbox'));
}

const photo = (name: string, type = 'image/jpeg', size = 10) => {
  const created = new File(['x'], name, { type });
  Object.defineProperty(created, 'size', { value: size });
  return created;
};

describe('ContactForm validation', () => {
  it('shows no errors before the first send', () => {
    render(<ContactForm {...props} />);
    expect(screen.queryByRole('group', { name: 'Please fix the following' })).toBeNull();
    expect(input('Name')).not.toHaveAttribute('aria-invalid');
  });

  it('marks the required fields, but not the message or the files', () => {
    render(<ContactForm {...props} />);
    for (const label of ['Name', 'Postcode']) expect(input(label)).toBeRequired();
    // Either contact will do, so neither is required on its own.
    expect(input('Phone (or email)')).not.toBeRequired();
    expect(input('Email (or phone)')).not.toBeRequired();
    expect(screen.getByRole('combobox')).toBeRequired();
    expect(screen.getByRole('checkbox')).toBeRequired();
    expect(input('Tell us about your project')).not.toBeRequired();
    expect(input('Photos or sketch (optional)')).not.toBeRequired();
  });

  it('lists every problem in a summary and shows each message by its field', async () => {
    render(<ContactForm {...props} />);
    await send();
    const summary = screen.getByRole('group', { name: 'Please fix the following' });
    const lines = within(summary)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(lines).toEqual([
      'Please enter your name.',
      'Please enter a phone number or an email address.',
      'Please enter your postcode.',
      'Please choose what you need.',
      'Please tick the box so we can contact you about your enquiry.',
    ]);
    expect(input('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(input('Name')).toHaveAccessibleDescription('Please enter your name.');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription(
      'Please tick the box so we can contact you about your enquiry.',
    );
  });

  it('moves focus to the summary, and each link focuses its field', async () => {
    render(<ContactForm {...props} />);
    await send();
    const summary = screen.getByRole('group', { name: 'Please fix the following' });
    await waitFor(() => {
      expect(summary).toHaveFocus();
    });
    await user.click(
      screen.getByRole('link', { name: 'Please enter a phone number or an email address.' }),
    );
    expect(input('Phone (or email)')).toHaveFocus();
    await user.click(screen.getByRole('link', { name: 'Please choose what you need.' }));
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('tells a malformed phone, email and postcode from missing ones', async () => {
    render(<ContactForm {...props} />);
    await fillValid({ 'Phone (or email)': '12345', 'Email (or phone)': 'nope', Postcode: 'XX' });
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('checkbox'));
    await send();
    expect(input('Phone (or email)')).toHaveAccessibleDescription(
      'Please enter a UK phone number, for example 07700 900123.',
    );
    expect(input('Email (or phone)')).toHaveAccessibleDescription(
      'Please enter a valid email address, for example you@example.com.',
    );
    expect(input('Postcode')).toHaveAccessibleDescription(
      'Please enter a UK postcode, for example RG1 1AA.',
    );
  });

  it('drops the "phone or email" message once an e-mail is typed', async () => {
    render(<ContactForm {...props} />);
    await send();
    await waitFor(() => {
      expect(screen.getByRole('group', { name: 'Please fix the following' })).toHaveFocus();
    });
    await user.type(input('Email (or phone)'), 'ada@example.com');
    expect(input('Phone (or email)')).not.toHaveAttribute('aria-invalid');
    expect(input('Email (or phone)')).not.toHaveAttribute('aria-invalid');
  });

  it('sends with only an e-mail address', async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid({ 'Phone (or email)': undefined });
    await send();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ phone: '', email: 'ada@example.com' }),
    );
  });

  it('clears a field’s message as soon as it is fixed, after a failed send', async () => {
    render(<ContactForm {...props} />);
    await send();
    expect(input('Name')).toHaveAttribute('aria-invalid', 'true');
    // The form moves focus to the error summary on the next animation frame. Wait for it:
    // on a slow machine the frame could otherwise fire mid-typing and steal the focus.
    await waitFor(() => {
      expect(screen.getByRole('group', { name: 'Please fix the following' })).toHaveFocus();
    });
    await user.type(input('Name'), 'Ada');
    expect(input('Name')).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText('Please enter your name.')).toBeNull();
    // Other fields keep their messages.
    expect(input('Phone (or email)')).toHaveAttribute('aria-invalid', 'true');
  });

  it('clears the consent message when the box is ticked', async () => {
    render(<ContactForm {...props} />);
    await send();
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid');
  });

  it('checks attachments as soon as they are chosen', async () => {
    render(<ContactForm {...props} />);
    const files = input('Photos or sketch (optional)');
    await user.upload(
      files,
      ['a', 'b', 'c', 'd', 'e', 'f'].map((n) => photo(`${n}.jpg`)),
    );
    expect(files).toHaveAccessibleDescription('Please add no more than 5 files.');

    await user.upload(files, photo('virus.zip', 'application/zip'));
    expect(files).toHaveAccessibleDescription('Please add photos only (JPEG, PNG, WebP or HEIC).');

    // This test browser cannot draw photos, so they stay as chosen and the size rules apply.
    await user.upload(files, photo('huge.jpg', 'image/jpeg', 3 * 1024 * 1024));
    await waitFor(() => {
      expect(files).toHaveAccessibleDescription('Each file must be smaller than 2 MB.');
    });

    await user.upload(files, [
      photo('a.jpg', 'image/jpeg', 1.5 * 1024 * 1024),
      photo('b.jpg', 'image/jpeg', 1.5 * 1024 * 1024),
      photo('c.jpg', 'image/jpeg', 1.5 * 1024 * 1024),
      photo('d.jpg', 'image/jpeg', 1.5 * 1024 * 1024),
    ]);
    await waitFor(() => {
      expect(files).toHaveAccessibleDescription('Together the files must be smaller than 5 MB.');
    });

    await user.upload(files, photo('fine.jpg'));
    await waitFor(() => {
      expect(files).not.toHaveAttribute('aria-invalid');
    });
  });

  it('judges the sizes of the shrunk photos, not of the originals', async () => {
    const small = photo('big.jpg', 'image/jpeg', 300 * 1024);
    const shrink = vi.fn(() => Promise.resolve([small]));
    render(<ContactForm {...props} shrink={shrink} />);
    const files = input('Photos or sketch (optional)');
    await user.upload(files, photo('big.HEIC', 'image/heic', 8 * 1024 * 1024));
    await waitFor(() => {
      expect(shrink).toHaveBeenCalledOnce();
    });
    expect(files).not.toHaveAttribute('aria-invalid');
  });

  it('does not shrink files that are refused anyway', async () => {
    const shrink = vi.fn((chosen: readonly File[]) => Promise.resolve([...chosen]));
    render(<ContactForm {...props} shrink={shrink} />);
    await user.upload(input('Photos or sketch (optional)'), photo('x.zip', 'application/zip'));
    expect(shrink).not.toHaveBeenCalled();
  });

  it('does not send while attachments are invalid', async () => {
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>().mockResolvedValue();
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    await user.upload(input('Photos or sketch (optional)'), photo('x.zip', 'application/zip'));
    await send();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('group', { name: 'Please fix the following' })).toBeInTheDocument();
  });
});

describe('ContactForm sending', () => {
  it('waits for the photos to be shrunk and sends the shrunk copies', async () => {
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>().mockResolvedValue();
    const small = photo('window.jpg', 'image/jpeg', 200 * 1024);
    let finish: (files: File[]) => void = () => undefined;
    const shrink = vi.fn(
      () =>
        new Promise<File[]>((resolve) => {
          finish = resolve;
        }),
    );
    render(<ContactForm {...props} onSubmit={onSubmit} shrink={shrink} />);
    await fillValid();
    await user.upload(
      input('Photos or sketch (optional)'),
      photo('window.HEIC', 'image/heic', 6e6),
    );
    await send();
    expect(onSubmit).not.toHaveBeenCalled();

    finish([small]);
    await screen.findByRole('heading', { level: 3, name: 'Thank you, Ada Lovelace' });
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0]?.[0].files).toEqual([small]);
  });

  it('sends the files as chosen when shrinking fails', async () => {
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>().mockResolvedValue();
    const chosen = photo('window.jpg', 'image/jpeg', 500 * 1024);
    render(
      <ContactForm
        {...props}
        onSubmit={onSubmit}
        shrink={() => Promise.reject(new Error('no canvas'))}
      />,
    );
    await fillValid();
    await user.upload(input('Photos or sketch (optional)'), chosen);
    await send();
    await screen.findByRole('heading', { level: 3, name: 'Thank you, Ada Lovelace' });
    expect(onSubmit.mock.calls[0]?.[0].files).toEqual([chosen]);
  });

  it('sends tidy data, shows a thank-you message with the name and moves focus to it', async () => {
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>().mockResolvedValue();
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    await user.type(input('Tell us about your project'), '  Six sash windows  ');
    await send();

    await screen.findByRole('heading', { level: 3, name: 'Thank you, Ada Lovelace' });
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      phone: '07700 900123',
      email: 'ada@example.com',
      postcode: 'RG1 1AA',
      service: 'windows',
      message: 'Six sash windows',
      files: [],
    });
    expect(screen.getByRole('heading', { level: 3 })).toHaveFocus();
    expect(screen.getByText(/We’ve got your enquiry/)).toBeInTheDocument();
    expect(screen.queryByRole('form')).toBeNull();
  });

  it('passes the chosen files on', async () => {
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>().mockResolvedValue();
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    await user.upload(input('Photos or sketch (optional)'), photo('window.jpg'));
    await send();
    await screen.findByRole('heading', { level: 3 });
    const sent = onSubmit.mock.calls[0]?.[0];
    expect(sent?.files.map((file) => file.name)).toEqual(['window.jpg']);
  });

  it('turns the button off while sending and ignores a second click', async () => {
    let finish: () => void = () => undefined;
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    await send();

    const button = await screen.findByRole('button', { name: 'Sending…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.click(button);
    expect(onSubmit).toHaveBeenCalledOnce();

    finish();
    await screen.findByRole('heading', { level: 3 });
  });

  it('keeps what was typed and says so when sending fails, and can be tried again', async () => {
    const onSubmit = vi
      .fn<(enquiry: Enquiry) => Promise<void>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce();
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    await send();

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not send your enquiry/);
    expect(input('Name')).toHaveValue('Ada Lovelace');
    expect(input('Email (or phone)')).toHaveValue('ada@example.com');
    expect(screen.getByRole('button', { name: 'Send enquiry' })).toBeEnabled();

    await send();
    await screen.findByRole('heading', { level: 3 });
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it('points at the files when the virus scanner refuses one, and keeps what was typed', async () => {
    const onSubmit = vi
      .fn<(enquiry: Enquiry) => Promise<void>>()
      .mockRejectedValue(new AttachmentRejected());
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    await user.upload(input('Photos or sketch (optional)'), photo('window.jpg'));
    await send();

    const summary = await screen.findByRole('group', { name: 'Please fix the following' });
    expect(summary).toHaveTextContent(/virus scanner flagged/);
    expect(screen.queryByText(/could not send your enquiry/)).toBeNull();
    expect(input('Name')).toHaveValue('Ada Lovelace');
    expect(screen.getByRole('button', { name: 'Send enquiry' })).toBeEnabled();
  });

  it('starts a new, empty form after "Send another enquiry"', async () => {
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>().mockResolvedValue();
    render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    await send();
    await user.click(await screen.findByRole('button', { name: 'Send another enquiry' }));

    expect(screen.getByRole('form', { name: 'Enquiry form' })).toBeInTheDocument();
    expect(input('Name')).toHaveValue('');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(screen.queryByRole('group', { name: 'Please fix the following' })).toBeNull();
  });

  it('pretends to succeed, without sending, when the hidden robot field is filled', async () => {
    const onSubmit = vi.fn<(enquiry: Enquiry) => Promise<void>>().mockResolvedValue();
    const { container } = render(<ContactForm {...props} onSubmit={onSubmit} />);
    await fillValid();
    const trap = container.querySelector<HTMLInputElement>('input[name="website"]');
    if (!trap) throw new Error('honeypot not found');
    await user.type(trap, 'http://spam.example');
    await send();
    await screen.findByRole('heading', { level: 3 });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps the honeypot out of reach of keyboards and screen readers', () => {
    const { container } = render(<ContactForm {...props} />);
    const trap = container.querySelector('input[name="website"]');
    expect(trap).toHaveAttribute('tabindex', '-1');
    expect(trap?.parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});
