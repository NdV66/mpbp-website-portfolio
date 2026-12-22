<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\Mail;
use PHPUnit\Framework\TestCase;

final class MailTest extends TestCase
{
    protected function tearDown(): void
    {
        Fixtures::cleanUp();
    }

    public function testComposesPlainTextForTheOffice(): void
    {
        $enquiry = Fixtures::validator()->check(Fixtures::post(), Fixtures::files([['door.jpg', Fixtures::jpeg()]]));
        $mail = Mail::compose($enquiry, Fixtures::settings());

        $this->assertSame('forms@example.com', $mail->from);
        $this->assertSame('office@example.com', $mail->to);
        $this->assertSame('New enquiry: Windows, RG1 1AA', $mail->subject);
        $this->assertStringContainsString("Name: Jane Doe\nPhone: 07700 900123\nEmail: jane@example.com", $mail->text);
        $this->assertStringContainsString('Sash windows, five of them.', $mail->text);
        $this->assertStringContainsString('Attachments: 1', $mail->text);
        $this->assertCount(1, $mail->attachments);
    }

    public function testTheVisitorIsOnlyInReplyTo(): void
    {
        $enquiry = Fixtures::validator()->check(Fixtures::post(), []);
        $mail = Mail::compose($enquiry, Fixtures::settings());
        $this->assertSame('jane@example.com', $mail->replyToAddress);
        $this->assertSame('Jane Doe', $mail->replyToName);
        $this->assertSame('forms@example.com', $mail->from);
    }

    public function testWithoutAnEmailAddressThereIsNoReplyTo(): void
    {
        $enquiry = Fixtures::validator()->check([...Fixtures::post(), 'email' => ''], []);
        $mail = Mail::compose($enquiry, Fixtures::settings());
        $this->assertNull($mail->replyToAddress);
        $this->assertStringContainsString('Email: (not given)', $mail->text);
    }

    public function testTheOfficeMailCarriesTheBusinessName(): void
    {
        $enquiry = Fixtures::validator()->check(Fixtures::post(), []);
        $mail = Mail::compose($enquiry, Fixtures::settings(), 'MPBP Group Ltd');
        $this->assertSame('MPBP Group Ltd', $mail->fromName);
        $this->assertFalse($mail->automatic);
    }

    public function testAcknowledgesTheVisitorWithoutRepeatingWhatTheyTyped(): void
    {
        $enquiry = Fixtures::validator()->check(Fixtures::post(), Fixtures::files([['door.jpg', Fixtures::jpeg()]]));
        $acknowledgement = Fixtures::acknowledgement();
        $mail = Mail::acknowledge($enquiry, Fixtures::settings(), $acknowledgement);

        $this->assertNotNull($mail);
        $this->assertSame('forms@example.com', $mail->from);
        $this->assertSame('MPBP Group Ltd', $mail->fromName);
        $this->assertSame('jane@example.com', $mail->to);
        // A reply goes to the business, not to the robot mailbox.
        $this->assertSame('office@example.com', $mail->replyToAddress);
        $this->assertSame($acknowledgement->subject, $mail->subject);
        $this->assertSame($acknowledgement->text, $mail->text);
        $this->assertTrue($mail->automatic);
        $this->assertSame([], $mail->attachments);
        foreach (['Jane', 'Sash windows', 'RG1'] as $typed) {
            $this->assertStringNotContainsString($typed, $mail->subject . $mail->text);
        }
    }

    public function testDoesNotAcknowledgeWithoutAnEmailAddress(): void
    {
        $enquiry = Fixtures::validator()->check([...Fixtures::post(), 'email' => ''], []);
        $this->assertNull(Mail::acknowledge($enquiry, Fixtures::settings(), Fixtures::acknowledgement()));
    }

    public function testSaysWhenNothingWasWritten(): void
    {
        $enquiry = Fixtures::validator()->check([...Fixtures::post(), 'message' => ''], []);
        $this->assertStringContainsString('(nothing written)', Mail::compose($enquiry, Fixtures::settings())->text);
    }
}
