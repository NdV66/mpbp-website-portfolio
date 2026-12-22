<?php

declare(strict_types=1);

namespace Mpbp;

/**
 * The business's display name and the automatic reply the visitor gets, from `shared.json` (generated
 * from the site's dictionary, so the wording is edited in `fe/src/i18n/locales/en.ts`).
 */
final class Acknowledgement
{
    public function __construct(
        public readonly string $fromName,
        public readonly string $subject,
        public readonly string $text,
    ) {
    }

    /** @param array{fromName: string, subject: string, text: string} $shared */
    public static function fromShared(array $shared): self
    {
        return new self($shared['fromName'], $shared['subject'], $shared['text']);
    }
}
