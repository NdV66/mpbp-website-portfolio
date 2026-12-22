<?php

declare(strict_types=1);

namespace Mpbp;

use PHPMailer\PHPMailer\PHPMailer;

/**
 * Sends over the authenticated SMTP of the client's mailbox (OVH: smtp.mail.ovh.net, port 465).
 * PHPMailer, never the bare `mail()`: it builds the headers itself, which protects against header
 * injection. The `From` is fixed to the mailbox; the visitor is only in `Reply-To`.
 */
final class SmtpMailer implements Mailer
{
    public function __construct(private readonly Settings $settings)
    {
    }

    public function send(Mail $mail): void
    {
        $mailer = new PHPMailer(true);
        $mailer->isSMTP();
        $mailer->Host = $this->settings->smtpHost;
        $mailer->Port = $this->settings->smtpPort;
        $mailer->SMTPAuth = true;
        $mailer->Username = $this->settings->smtpUser;
        $mailer->Password = $this->settings->smtpPass;
        // 465 is TLS from the first byte; other ports upgrade with STARTTLS, which we then require.
        $mailer->SMTPSecure = $this->settings->smtpPort === 465
            ? PHPMailer::ENCRYPTION_SMTPS
            : PHPMailer::ENCRYPTION_STARTTLS;
        $mailer->SMTPAutoTLS = false;
        $mailer->Timeout = 15;
        $mailer->CharSet = PHPMailer::CHARSET_UTF8;
        $mailer->isHTML(false);

        $mailer->setFrom($mail->from, $mail->fromName);
        if ($mail->automatic) {
            $mailer->addCustomHeader('Auto-Submitted', 'auto-replied');
        }
        $mailer->addAddress($mail->to);
        if ($mail->replyToAddress !== null) {
            $mailer->addReplyTo($mail->replyToAddress, $mail->replyToName ?? '');
        }
        $mailer->Subject = $mail->subject;
        $mailer->Body = $mail->text;
        foreach ($mail->attachments as $attachment) {
            $mailer->addAttachment(
                $attachment->path,
                $attachment->filename,
                PHPMailer::ENCODING_BASE64,
                $attachment->contentType,
            );
        }
        $mailer->send();
    }
}
