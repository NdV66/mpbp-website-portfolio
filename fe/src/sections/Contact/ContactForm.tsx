import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { useTranslations } from '@i18n/useTranslations';
import { classNames } from '@lib/classNames';
import {
  AttachmentRejected,
  normalisePostcode,
  prepareChallenge,
  shrinkPhotos,
  submitEnquiry,
  validateEnquiry,
  validateFiles,
  type EnquiryErrorCode,
  type EnquiryErrors,
  type EnquiryField,
  type EnquirySubmitter,
  type EnquiryValues,
} from '@lib/enquiry';
import { Button } from '@ui/Button';
import { Checkbox } from '@ui/Checkbox';
import { Field } from '@ui/Field';
import { FileUpload } from '@ui/FileUpload';
import { Icon } from '@ui/Icon';
import { Input } from '@ui/Input';
import { Select, type SelectOption } from '@ui/Select';
import { Textarea } from '@ui/Textarea';
import { enquiryLimits, fileInputAccept } from '../../config/enquiry';
import styles from './Contact.module.css';

export interface ContactFormProps {
  /** Locale of the page, for the validation, error and success messages. */
  locale: string;
  /** Accessible name of the form. */
  label: string;
  head: { eyebrow: string; title: string; lead: string };
  fields: {
    name: { label: string; placeholder: string };
    phone: { label: string; placeholder: string };
    email: { label: string; placeholder: string };
    postcode: { label: string; placeholder: string };
    service: { label: string; placeholder: string; options: readonly SelectOption[] };
    message: { label: string; placeholder: string };
    upload: { label: string; prompt: string; promptShort: string };
  };
  consent: string;
  submit: string;
  replyNote: string;
  /** Id of the heading, for the section's `aria-labelledby`. */
  titleId: string;
  /** Delivers the enquiry. Defaults to the stand-in until delivery is decided (T37). */
  onSubmit?: EnquirySubmitter;
  /** Makes the chosen photos smaller before they are sent. Tests pass their own. */
  shrink?: (files: readonly File[]) => Promise<File[]>;
}

type Status = 'idle' | 'sending' | 'sent' | 'failed';

/** A copy of `errors` without `field`. */
function without(errors: EnquiryErrors, field: EnquiryField): EnquiryErrors {
  return Object.fromEntries(Object.entries(errors).filter(([key]) => key !== field));
}

/** Ids of the controls, so the error summary can link to them. In the order they appear. */
const FIELD_IDS: Record<EnquiryField, string> = {
  name: 'contact-name',
  phone: 'contact-phone',
  email: 'contact-email',
  postcode: 'contact-postcode',
  service: 'contact-service',
  files: 'contact-files',
  consent: 'contact-consent',
};
const FIELD_ORDER = Object.keys(FIELD_IDS) as EnquiryField[];

const isField = (name: string): name is EnquiryField => name in FIELD_IDS;

function text(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === 'string' ? value : '';
}

function readValues(form: HTMLFormElement, files: readonly File[]): EnquiryValues {
  const data = new FormData(form);
  return {
    name: text(data, 'name'),
    phone: text(data, 'phone'),
    email: text(data, 'email'),
    postcode: text(data, 'postcode'),
    service: text(data, 'service'),
    consent: data.get('consent') !== null,
    files,
  };
}

/**
 * The enquiry form card (Figma 25:249 desktop, 27:404 mobile). The fields sit in two columns
 * when the card itself is wide enough (a container query, so it works at any page width).
 *
 * Behaviour: nothing is checked until the first send; then problems are listed in a summary the
 * focus moves to, each field shows its own message, and fixing a field clears its message
 * straight away. Attachments are checked as soon as they are chosen. While sending the button is
 * off, a failure keeps what was typed, and success replaces the form with a thank-you message.
 */
export function ContactForm({
  locale,
  label,
  head,
  fields,
  consent,
  submit,
  replyNote,
  titleId,
  onSubmit = submitEnquiry,
  shrink = shrinkPhotos,
}: ContactFormProps) {
  const t = useTranslations(locale);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [sentName, setSentName] = useState('');
  const summaryRef = useRef<HTMLDivElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  // The photos as they will be sent: shrinking runs in the background after each choice, and
  // sending waits for it. `choice` tells a late result of an older choice to step aside.
  const prepared = useRef<Promise<File[]>>(Promise.resolve([]));
  const choice = useRef(0);
  const busy = useRef(false);

  useEffect(() => {
    if (status === 'sent') thanksRef.current?.focus();
  }, [status]);

  // Each request moves focus to the error summary once it is on screen. An effect runs after the
  // render that shows it; a timer such as requestAnimationFrame can fire before it in Safari.
  const [summaryFocus, setSummaryFocus] = useState(0);
  useEffect(() => {
    if (summaryFocus > 0) summaryRef.current?.focus();
  }, [summaryFocus]);
  const focusSummary = () => {
    setSummaryFocus((count) => count + 1);
  };

  const message = (field: EnquiryField): string | undefined => {
    const code = errors[field];
    if (!code) return undefined;
    switch (field) {
      case 'name':
        return t('contact.errors.name.required');
      case 'phone':
        return code === 'invalid'
          ? t('contact.errors.phone.invalid')
          : t('contact.errors.phone.required');
      case 'email':
        return t('contact.errors.email.invalid');
      case 'postcode':
        return code === 'invalid'
          ? t('contact.errors.postcode.invalid')
          : t('contact.errors.postcode.required');
      case 'service':
        return t('contact.errors.service.required');
      case 'consent':
        return t('contact.errors.consent.required');
      case 'files':
        if (code === 'tooMany') {
          return t('contact.errors.files.tooMany', { max: enquiryLimits.maxFiles });
        }
        if (code === 'tooLarge') {
          return t('contact.errors.files.tooLarge', { size: enquiryLimits.maxFileSizeMb });
        }
        if (code === 'totalTooLarge') {
          return t('contact.errors.files.totalTooLarge', { size: enquiryLimits.maxTotalSizeMb });
        }
        if (code === 'infected') return t('contact.errors.files.infected');
        return t('contact.errors.files.type');
    }
  };

  const setFieldError = (field: EnquiryField, code: EnquiryErrorCode | undefined) => {
    setErrors((current) =>
      code ? { ...without(current, field), [field]: code } : without(current, field),
    );
  };

  // After a failed send, fixing a field clears (or updates) its own message immediately.
  const handleChange = (event: SyntheticEvent<HTMLFormElement>) => {
    const target = event.target;
    if (!attempted || !(target instanceof HTMLElement) || !('name' in target)) return;
    const name = String(target.name);
    if (!isField(name) || name === 'files') return;
    const found = validateEnquiry(readValues(event.currentTarget, files), enquiryLimits);
    // Phone and e-mail depend on each other: typing one can clear the other's message.
    const affected: EnquiryField[] =
      name === 'phone' || name === 'email' ? ['phone', 'email'] : [name];
    for (const field of affected) setFieldError(field, found[field]);
  };

  const handleFiles = (chosen: File[]) => {
    setFiles(chosen);
    // Number and type are known at once; sizes only after shrinking.
    const early = validateFiles(chosen, {
      ...enquiryLimits,
      maxFileSizeMb: Infinity,
      maxTotalSizeMb: Infinity,
    });
    setFieldError('files', early);
    const current = ++choice.current;
    const job = early ? Promise.resolve(chosen) : shrink(chosen).catch(() => chosen);
    prepared.current = job;
    void job.then((ready) => {
      if (current !== choice.current) return;
      setFiles(ready);
      setFieldError('files', validateFiles(ready, enquiryLimits));
    });
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending' || busy.current) return;
    busy.current = true;
    try {
      await send(event.currentTarget);
    } finally {
      busy.current = false;
    }
  };

  const send = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const files = await prepared.current;

    setAttempted(true);
    const found = validateEnquiry(readValues(form, files), enquiryLimits);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusSummary();
      return;
    }

    const name = text(data, 'name').trim();
    // A hidden field only robots fill in: pretend it worked, send nothing.
    if (text(data, 'website') !== '') {
      setSentName(name);
      setStatus('sent');
      return;
    }

    setStatus('sending');
    try {
      await onSubmit({
        name,
        phone: text(data, 'phone').trim(),
        email: text(data, 'email').trim(),
        postcode: normalisePostcode(text(data, 'postcode')),
        service: text(data, 'service'),
        message: text(data, 'message').trim(),
        files,
      });
      setSentName(name);
      setStatus('sent');
    } catch (error) {
      if (error instanceof AttachmentRejected) {
        setStatus('idle');
        setErrors({ files: 'infected' });
        focusSummary();
        return;
      }
      setStatus('failed');
    }
  };

  const startAgain = () => {
    setStatus('idle');
    setErrors({});
    setAttempted(false);
    setFiles([]);
    choice.current += 1;
    prepared.current = Promise.resolve([]);
  };

  const problems = FIELD_ORDER.filter((field) => errors[field]);
  const sending = status === 'sending';

  return (
    <div className={classNames(styles.form, status === 'sent' && styles.sent)}>
      <div className={styles.head}>
        <p className={styles.eyebrow}>{head.eyebrow}</p>
        <h2 id={titleId} className={styles.title}>
          {head.title}
        </h2>
        <p className={styles.lead}>{head.lead}</p>
      </div>

      {status === 'sent' ? (
        <div className={styles.success}>
          <span className={styles.successBadge}>
            <Icon name="check" size="md" />
          </span>
          <h3 ref={thanksRef} tabIndex={-1} className={styles.successTitle}>
            {t('contact.success.title', { name: sentName })}
          </h3>
          <p className={styles.successBody}>{t('contact.success.body')}</p>
          <Button variant="secondary" onClick={startAgain}>
            {t('contact.success.another')}
          </Button>
        </div>
      ) : (
        <form
          className={styles.fields}
          aria-label={label}
          noValidate
          // Bubbles from any field: the check is prepared when the visitor starts, not on every page view.
          onFocus={prepareChallenge}
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          onChange={handleChange}
          onBlur={handleChange}
        >
          {status === 'failed' && (
            <p className={styles.banner} role="alert">
              {t('contact.submitError')}
            </p>
          )}

          {problems.length > 0 && (
            <div
              ref={summaryRef}
              className={styles.summary}
              tabIndex={-1}
              role="group"
              aria-labelledby="contact-summary-title"
            >
              <p id="contact-summary-title" className={styles.summaryTitle}>
                {t('contact.summaryTitle')}
              </p>
              <ul className={styles.summaryList}>
                {problems.map((field) => (
                  <li key={field}>
                    <a
                      href={`#${FIELD_IDS[field]}`}
                      onClick={(event) => {
                        event.preventDefault();
                        document.getElementById(FIELD_IDS[field])?.focus();
                      }}
                    >
                      {message(field)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.pair}>
            <Field id={FIELD_IDS.name} label={fields.name.label} required error={message('name')}>
              {(control) => (
                <Input
                  {...control}
                  name="name"
                  autoComplete="name"
                  placeholder={fields.name.placeholder}
                />
              )}
            </Field>
            <Field id={FIELD_IDS.phone} label={fields.phone.label} error={message('phone')}>
              {(control) => (
                <Input
                  {...control}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={fields.phone.placeholder}
                />
              )}
            </Field>
          </div>

          <div className={styles.pair}>
            <Field id={FIELD_IDS.email} label={fields.email.label} error={message('email')}>
              {(control) => (
                <Input
                  {...control}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={fields.email.placeholder}
                />
              )}
            </Field>
            <Field
              id={FIELD_IDS.postcode}
              label={fields.postcode.label}
              required
              error={message('postcode')}
            >
              {(control) => (
                <Input
                  {...control}
                  name="postcode"
                  autoComplete="postal-code"
                  placeholder={fields.postcode.placeholder}
                />
              )}
            </Field>
          </div>

          <Field
            id={FIELD_IDS.service}
            label={fields.service.label}
            required
            error={message('service')}
          >
            {(control) => (
              <Select
                {...control}
                name="service"
                options={fields.service.options}
                placeholder={fields.service.placeholder}
              />
            )}
          </Field>

          <Field label={fields.message.label}>
            {(control) => (
              <Textarea {...control} name="message" placeholder={fields.message.placeholder} />
            )}
          </Field>

          <Field
            id={FIELD_IDS.files}
            label={fields.upload.label}
            labelClassName={classNames(styles.uploadLabel)}
            error={message('files')}
          >
            {(control) => (
              <FileUpload
                {...control}
                name="files"
                multiple
                accept={fileInputAccept}
                onFilesChange={handleFiles}
                prompt={
                  <>
                    <span className={styles.wide}>{fields.upload.prompt}</span>
                    <span className={styles.narrow}>{fields.upload.promptShort}</span>
                  </>
                }
              />
            )}
          </Field>

          <div className={styles.consent}>
            <Checkbox
              id={FIELD_IDS.consent}
              name="consent"
              required
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
            >
              {consent}
            </Checkbox>
            {errors.consent && (
              <p id="contact-consent-error" className={styles.checkError}>
                {message('consent')}
              </p>
            )}
          </div>

          {/* Honeypot: invisible to people (and skipped by keyboard and screen readers). */}
          <div className={styles.trap} aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className={styles.submitRow}>
            <Button type="submit" className={styles.submit} disabled={sending} aria-busy={sending}>
              {sending ? t('contact.sending') : submit}
            </Button>
            <p className={styles.note}>{replyNote}</p>
          </div>
        </form>
      )}
    </div>
  );
}
