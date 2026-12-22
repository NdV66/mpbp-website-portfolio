<?php

declare(strict_types=1);

namespace Mpbp;

/** For local development: prints the message to the PHP error log instead of sending it. */
final class LogMailer implements Mailer
{
    public function send(Mail $mail): void
    {
        error_log("[mail not sent: mail_transport=log]\nSubject: {$mail->subject}\n{$mail->text}");
    }
}
