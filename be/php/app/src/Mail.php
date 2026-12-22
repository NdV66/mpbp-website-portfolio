<?php

declare(strict_types=1);

namespace Mpbp;

/** The e-mail the business receives. Plain text: nothing the visitor typed is read as markup. */
final class Mail
{
    /**
     * @param list<Attachment> $attachments
     */
    public function __construct(
        public readonly string $from,
        public readonly string $to,
        public readonly ?string $replyToName,
        public readonly ?string $replyToAddress,
        public readonly string $subject,
        public readonly string $text,
        public readonly array $attachments,
        /** The name shown next to the sender's address. */
        public readonly string $fromName = '',
        /** An automatic message: marked so that other robots do not answer it (RFC 3834). */
        public readonly bool $automatic = false,
    ) {
    }

    /**
     * The automatic "we have it" e-mail to the visitor, or null when they gave no address. It holds
     * nothing they typed, so it cannot carry someone's message to a third party; a reply to it goes
     * to the business.
     */
    public static function acknowledge(Enquiry $enquiry, Settings $settings, Acknowledgement $acknowledgement): ?self
    {
        if ($enquiry->email === '') {
            return null;
        }
        return new self(
            $settings->from,
            $enquiry->email,
            $acknowledgement->fromName,
            $settings->to,
            $acknowledgement->subject,
            $acknowledgement->text,
            [],
            $acknowledgement->fromName,
            true,
        );
    }

    public static function compose(Enquiry $enquiry, Settings $settings, string $fromName = ''): self
    {
        $lines = [
            'Name: ' . $enquiry->name,
            'Phone: ' . ($enquiry->phone !== '' ? $enquiry->phone : '(not given)'),
            'Email: ' . ($enquiry->email !== '' ? $enquiry->email : '(not given)'),
            'Postcode: ' . $enquiry->postcode,
            'Service: ' . $enquiry->service,
            '',
            'About the project:',
            $enquiry->message !== '' ? $enquiry->message : '(nothing written)',
            '',
            'Attachments: ' . count($enquiry->attachments),
            'The visitor ticked the data processing consent box.',
        ];
        return new self(
            $settings->from,
            $settings->to,
            // "Reply" in the mail program then answers the visitor.
            $enquiry->email !== '' ? $enquiry->name : null,
            $enquiry->email !== '' ? $enquiry->email : null,
            'New enquiry: ' . $enquiry->service . ', ' . $enquiry->postcode,
            implode("\n", $lines),
            $enquiry->attachments,
            $fromName,
        );
    }
}
