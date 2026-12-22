<?php

declare(strict_types=1);

namespace Mpbp;

/** The enquiry did not pass the checks; `errors` maps a field to an error code the form can show. */
final class Rejected extends \RuntimeException
{
    /**
     * @param array<string, string> $errors
     */
    public function __construct(public readonly array $errors)
    {
        parent::__construct('Enquiry rejected');
    }
}
