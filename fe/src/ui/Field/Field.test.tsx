import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from '../Input';
import { Field } from './Field';

describe('Field', () => {
  it('connects the label to the control', () => {
    render(<Field label="Name">{(control) => <Input {...control} />}</Field>);
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
  });

  it('describes the control with the hint', () => {
    render(
      <Field label="Phone" hint="We only call about your visit">
        {(control) => <Input {...control} />}
      </Field>,
    );
    expect(screen.getByLabelText('Phone')).toHaveAccessibleDescription(
      'We only call about your visit',
    );
  });

  it('marks the control invalid and describes it with the error', () => {
    render(
      <Field label="Email" error="Enter a valid email">
        {(control) => <Input {...control} />}
      </Field>,
    );
    const input = screen.getByLabelText('Email');
    expect(input).toBeInvalid();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email');
  });

  it('describes the control with hint and error together', () => {
    render(
      <Field label="Email" hint="Hint text" error="Error text">
        {(control) => <Input {...control} />}
      </Field>,
    );
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Hint text Error text');
  });

  it('is valid and undescribed when there is no hint or error', () => {
    render(<Field label="Name">{(control) => <Input {...control} />}</Field>);
    const input = screen.getByLabelText('Name');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('passes required to the control', () => {
    render(
      <Field label="Name" required>
        {(control) => <Input {...control} />}
      </Field>,
    );
    expect(screen.getByLabelText('Name')).toBeRequired();
  });

  it('gives every field its own id', () => {
    render(
      <>
        <Field label="A">{(control) => <Input {...control} />}</Field>
        <Field label="B">{(control) => <Input {...control} />}</Field>
      </>,
    );
    expect(screen.getByLabelText('A').id).not.toBe(screen.getByLabelText('B').id);
  });
});
