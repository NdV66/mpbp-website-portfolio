<?php

declare(strict_types=1);

namespace Mpbp;

/** Hands a mail to a mail server; throws when it was not accepted. */
interface Mailer
{
    public function send(Mail $mail): void;
}
