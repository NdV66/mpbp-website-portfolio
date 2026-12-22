<?php

declare(strict_types=1);

namespace Mpbp;

/** A file to attach. It is read from PHP's temporary upload only when the mail is built. */
final class Attachment
{
    public function __construct(
        public readonly string $filename,
        public readonly string $contentType,
        public readonly string $path,
    ) {
    }
}
