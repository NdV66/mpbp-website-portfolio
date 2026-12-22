import { useId, type ReactNode } from 'react';
import { classNames } from '@lib/classNames';
import styles from './Field.module.css';

/** Props a form control needs to be wired to its `Field` (label, hint, error). */
export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  required?: true;
}

export interface FieldProps {
  /** Visible label. Include "(optional)" in the translated text when the field is optional. */
  label: string;
  /** Help text under the control. */
  hint?: string | undefined;
  /** Validation message. Its presence marks the control as invalid. */
  error?: string | undefined;
  /** Marks the control as required for the browser and assistive technology. */
  required?: boolean;
  /** Fixed id for the control, when something else must link to it (an error summary). */
  id?: string;
  className?: string;
  /** Extra class for the label, e.g. to hide it visually on phones (it stays for screen readers). */
  labelClassName?: string;
  /** Render function: spread the received props onto the control (`Input`, `Select`, …). */
  children: (control: FieldControlProps) => ReactNode;
}

/**
 * Label, control, hint and error message, wired together with `htmlFor` and `aria-describedby`.
 * The control is a render prop so any form component can be used without cloning elements.
 */
export function Field({
  label,
  hint,
  error,
  required,
  id: fixedId,
  className,
  labelClassName,
  children,
}: FieldProps) {
  const generatedId = useId();
  const id = fixedId ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  const control: FieldControlProps = {
    id,
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
    ...(error ? { 'aria-invalid': true as const } : {}),
    ...(required ? { required: true as const } : {}),
  };

  return (
    <div className={classNames(styles.field, className)}>
      <label className={classNames(styles.label, labelClassName)} htmlFor={id}>
        {label}
      </label>
      {children(control)}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
