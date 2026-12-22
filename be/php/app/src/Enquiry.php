<?php

declare(strict_types=1);

namespace Mpbp;

/** A checked enquiry, ready to be turned into an e-mail. */
final class Enquiry
{
    /**
     * @param list<Attachment> $attachments
     */
    public function __construct(
        public readonly string $name,
        public readonly string $phone,
        public readonly string $email,
        public readonly string $postcode,
        public readonly string $service,
        public readonly string $message,
        public readonly array $attachments,
    ) {
    }
}
