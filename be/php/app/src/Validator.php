<?php

declare(strict_types=1);

namespace Mpbp;

/**
 * Reads and checks a posted enquiry. The rules are the same as the form's in the browser and the
 * Node sender's (`fe/src/lib/enquiry/validate.ts`, `be/src/enquiry.ts`); the limits and the list of
 * services come from `shared.json`, which a test keeps in step with the TypeScript.
 */
final class Validator
{
    public const MAX_NAME_LENGTH = 100;
    public const MAX_MESSAGE_LENGTH = 5000;
    /** No text field is looked at beyond this, so no check ever runs over a huge string. */
    private const MAX_FIELD_LENGTH = 6000;
    private const MB = 1024 * 1024;

    /**
     * @param array{maxFiles: int, maxFileSizeMb: int, maxTotalSizeMb: int} $limits
     * @param array<string, string> $services value => readable name
     * @param callable(string): bool $isUploaded whether a path is a file PHP received from the request
     */
    public function __construct(
        private readonly array $limits,
        private readonly array $services,
        private $isUploaded = 'is_uploaded_file',
    ) {
    }

    /**
     * @param array<string, mixed> $post
     * @param array<string, mixed> $files the `$_FILES` array
     * @throws Rejected
     */
    public function check(array $post, array $files): Enquiry
    {
        foreach ($post as $value) {
            if (is_array($value) || (is_string($value) && mb_strlen($value, 'UTF-8') > self::MAX_FIELD_LENGTH)) {
                throw new Rejected(['text' => 'invalid']);
            }
        }
        $text = static fn (string $key): string => trim((string) ($post[$key] ?? ''));

        $name = $text('name');
        $phone = $text('phone');
        $email = $text('email');
        $postcode = $text('postcode');
        $service = $text('service');
        $consent = $text('consent') !== '';
        $uploads = self::uploads($files);

        $errors = [];
        if ($name === '') {
            $errors['name'] = 'required';
        }
        if ($phone === '' && $email === '') {
            $errors['phone'] = 'required';
        }
        if ($phone !== '' && !self::isUkPhone($phone)) {
            $errors['phone'] = 'invalid';
        }
        if ($email !== '' && !self::isEmail($email)) {
            $errors['email'] = 'invalid';
        }
        // Stricter than the browser check: one plain address, since it becomes the Reply-To header.
        if ($email !== '' && preg_match('/[,;:<>()\[\]\\\\"]/', $email) === 1) {
            $errors['email'] = 'invalid';
        }
        if ($postcode === '') {
            $errors['postcode'] = 'required';
        } elseif (!self::isPostcode($postcode)) {
            $errors['postcode'] = 'invalid';
        }
        if ($service === '' || !array_key_exists($service, $this->services)) {
            $errors['service'] = 'required';
        }
        if (!$consent) {
            $errors['consent'] = 'required';
        }
        $fileError = $this->checkUploads($uploads);
        if ($fileError !== null) {
            $errors['files'] = $fileError;
        }
        if ($errors !== []) {
            throw new Rejected($errors);
        }

        $message = $text('message');
        // Single-line values end up in the subject and headers of the e-mail.
        $singleLine = [$name, $phone, $email];
        $bad = mb_strlen($name, 'UTF-8') > self::MAX_NAME_LENGTH
            || mb_strlen($message, 'UTF-8') > self::MAX_MESSAGE_LENGTH;
        foreach ($singleLine as $value) {
            // Also line separators and direction overrides, which have no place in these either.
            if (preg_match('/[\p{Cc}\p{Zl}\p{Zp}\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', $value) === 1) {
                $bad = true;
            }
        }
        if ($bad) {
            throw new Rejected(['text' => 'invalid']);
        }

        $attachments = [];
        foreach ($uploads as $upload) {
            $type = Files::sniff(self::head($upload['tmp_name']));
            if ($type === null) {
                throw new Rejected(['files' => 'type']);
            }
            $attachments[] = new Attachment(Files::safeName($upload['name'], $type), $type, $upload['tmp_name']);
        }

        return new Enquiry(
            $name,
            $phone,
            $email,
            self::normalisePostcode($postcode),
            $this->services[$service],
            $message,
            $attachments,
        );
    }

    /**
     * One entry per real upload. `files[]` arrives as parallel lists; an empty file input posts one
     * entry with no name and error 4 (no file), which is not an attachment.
     *
     * @param array<string, mixed> $files
     * @return list<array{name: string, tmp_name: string, size: int, error: int}>
     */
    public static function uploads(array $files): array
    {
        $field = $files['files'] ?? null;
        if (!is_array($field)) {
            return [];
        }
        $names = (array) ($field['name'] ?? []);
        $out = [];
        foreach ($names as $i => $name) {
            $error = (int) (((array) $field['error'])[$i] ?? UPLOAD_ERR_NO_FILE);
            $size = (int) (((array) $field['size'])[$i] ?? 0);
            // Nothing there, as in the Node sender: an empty file is not an attachment either.
            if ($error === UPLOAD_ERR_NO_FILE || ($error === UPLOAD_ERR_OK && $size === 0)) {
                continue;
            }
            $out[] = [
                'name' => (string) $name,
                'tmp_name' => (string) (((array) $field['tmp_name'])[$i] ?? ''),
                'size' => $size,
                'error' => $error,
            ];
        }
        return $out;
    }

    /**
     * @param list<array{name: string, tmp_name: string, size: int, error: int}> $uploads
     */
    private function checkUploads(array $uploads): ?string
    {
        if (count($uploads) > $this->limits['maxFiles']) {
            return 'tooMany';
        }
        $total = 0;
        foreach ($uploads as $upload) {
            if ($upload['error'] === UPLOAD_ERR_INI_SIZE || $upload['error'] === UPLOAD_ERR_FORM_SIZE) {
                return 'tooLarge';
            }
            if ($upload['error'] !== UPLOAD_ERR_OK || !($this->isUploaded)($upload['tmp_name'])) {
                throw new Rejected(['text' => 'invalid']);
            }
            if ($upload['size'] > $this->limits['maxFileSizeMb'] * self::MB) {
                return 'tooLarge';
            }
            $total += $upload['size'];
        }
        return $total > $this->limits['maxTotalSizeMb'] * self::MB ? 'totalTooLarge' : null;
    }

    private static function head(string $path): string
    {
        $handle = @fopen($path, 'rb');
        if ($handle === false) {
            return '';
        }
        $head = (string) fread($handle, 32);
        fclose($handle);
        return $head;
    }

    private static function isEmail(string $value): bool
    {
        return mb_strlen($value, 'UTF-8') <= 254 && preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+\z/u', $value) === 1;
    }

    /** 0 or +44 (or 0044), then 9 or 10 digits; spaces, dashes, dots, brackets and "(0)" are fine. */
    private static function isUkPhone(string $value): bool
    {
        $compact = (string) preg_replace(['/\(0\)/', '/[\s\-.()]/u'], '', $value);
        return preg_match('/^(?:\+44|0044|0)\d{9,10}\z/', $compact) === 1;
    }

    /** Outward code, optional space, inward code: "RG1 1AA", "SW1A 1AA", "M1 1AE". */
    private static function isPostcode(string $value): bool
    {
        return preg_match('/^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\z/i', $value) === 1;
    }

    /** "rg11aa" becomes "RG1 1AA". */
    public static function normalisePostcode(string $value): string
    {
        $compact = strtoupper((string) preg_replace('/\s+/u', '', $value));
        return self::isPostcode($compact) ? substr($compact, 0, -3) . ' ' . substr($compact, -3) : trim($value);
    }
}
