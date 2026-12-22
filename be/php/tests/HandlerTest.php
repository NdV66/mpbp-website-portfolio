<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\Challenge;
use Mpbp\FileStore;
use Mpbp\Handler;
use Mpbp\Mail;
use Mpbp\Mailer;
use PHPUnit\Framework\TestCase;

final class HandlerTest extends TestCase
{
    /** @var list<Mail> */
    private array $sent = [];
    /** @var list<string> */
    private array $log = [];
    private bool $mailFails = false;
    private bool $replyFails = false;
    /** Real time at the start, because the store's files carry the real modification time. */
    private int $now = 0;
    private ?string $directory = null;

    protected function setUp(): void
    {
        $this->now = time();
    }

    protected function tearDown(): void
    {
        Fixtures::cleanUp();
    }

    private function challenge(): Challenge
    {
        return new Challenge(Fixtures::SECRET, fn (): int => $this->now);
    }

    private function handler(): Handler
    {
        $this->directory ??= Fixtures::temporaryDirectory();
        $mailer = new class ($this) implements Mailer {
            public function __construct(private readonly HandlerTest $test)
            {
            }

            public function send(Mail $mail): void
            {
                $this->test->deliver($mail);
            }
        };
        return new Handler(
            Fixtures::settings(),
            Fixtures::validator(),
            $mailer,
            $this->challenge(),
            new FileStore($this->directory),
            20,
            Fixtures::acknowledgement(),
            function (string $line): void {
                $this->log[] = $line;
            },
            fn (): int => $this->now,
        );
    }

    /** @internal for the double above */
    public function deliver(Mail $mail): void
    {
        if ($this->mailFails || ($this->replyFails && $mail->automatic)) {
            throw new \RuntimeException('550 jane@example.com rejected');
        }
        $this->sent[] = $mail;
    }

    /** @return array<string, string> */
    private function server(array $extra = []): array
    {
        return [...[
            'HTTP_ORIGIN' => 'https://site.example',
            'CONTENT_TYPE' => 'multipart/form-data; boundary=x',
            'CONTENT_LENGTH' => '1000',
            'REMOTE_ADDR' => '203.0.113.7',
        ], ...$extra];
    }

    /**
     * A form with a solved challenge, posted after the time a person needs.
     *
     * @param array<string, string> $extra
     * @return array<string, string>
     */
    private function post(array $extra = []): array
    {
        $token = Fixtures::solve($this->challenge());
        $this->now += 10;
        return [...Fixtures::post(), 'challenge' => $token, ...$extra];
    }

    public function testSendsAGoodEnquiry(): void
    {
        [$status, $body] = $this->handler()->handle($this->server(), $this->post(), Fixtures::files([['a.jpg', Fixtures::jpeg()]]));
        $this->assertSame(200, $status);
        $this->assertSame(['ok' => true], $body);
        $this->assertCount(2, $this->sent);
        $this->assertSame('office@example.com', $this->sent[0]->to);
        $this->assertCount(1, $this->sent[0]->attachments);
        $this->assertSame('jane@example.com', $this->sent[1]->to);
        $this->assertTrue($this->sent[1]->automatic);
    }

    public function testSendsNoAutomaticReplyWithoutAnEmailAddress(): void
    {
        [$status] = $this->handler()->handle($this->server(), $this->post(['email' => '']), []);
        $this->assertSame(200, $status);
        $this->assertCount(1, $this->sent);
    }

    public function testAFailedAutomaticReplyStillReportsSuccess(): void
    {
        $this->replyFails = true;
        [$status, $body] = $this->handler()->handle($this->server(), $this->post(), []);
        $this->assertSame([200, ['ok' => true]], [$status, $body]);
        $this->assertCount(1, $this->sent);
        $this->assertSame(['enquiry: sent', 'enquiry: automatic reply failed: RuntimeException'], $this->log);
    }

    public function testRefusesAnotherOrigin(): void
    {
        foreach (['https://evil.example', ''] as $origin) {
            [$status] = $this->handler()->handle($this->server(['HTTP_ORIGIN' => $origin]), $this->post(), []);
            $this->assertSame(403, $status);
        }
        $this->assertSame([], $this->sent);
    }

    public function testRefusesAnythingButAMultipartForm(): void
    {
        [$status] = $this->handler()->handle($this->server(['CONTENT_TYPE' => 'application/json']), [], []);
        $this->assertSame(415, $status);
    }

    public function testRefusesABodyThatIsTooLargeOrThatPhpThrewAway(): void
    {
        [$huge] = $this->handler()->handle($this->server(['CONTENT_LENGTH' => (string) (30 * 1024 * 1024)]), $this->post(), []);
        $this->assertSame(413, $huge);
        // Over post_max_size PHP leaves $_POST and $_FILES empty.
        [$dropped] = $this->handler()->handle($this->server(), [], []);
        $this->assertSame(413, $dropped);
    }

    public function testARobotsHiddenFieldLooksSuccessfulAndSendsNothing(): void
    {
        [$status, $body] = $this->handler()->handle($this->server(), $this->post(['website' => 'http://spam.example']), []);
        $this->assertSame([200, ['ok' => true]], [$status, $body]);
        $this->assertSame([], $this->sent);
    }

    public function testReportsFieldErrorsAndKeepsTheChallengeUsable(): void
    {
        $handler = $this->handler();
        $post = $this->post();
        [$status, $body] = $handler->handle($this->server(), [...$post, 'postcode' => 'nope'], []);
        $this->assertSame(400, $status);
        $this->assertSame(['ok' => false, 'errors' => ['postcode' => 'invalid']], $body);
        // The same challenge, now with the typo fixed, still works.
        [$again] = $handler->handle($this->server(), $post, []);
        $this->assertSame(200, $again);
    }

    public function testRefusesWithoutAChallenge(): void
    {
        $post = $this->post();
        unset($post['challenge']);
        [$status, $body] = $this->handler()->handle($this->server(), $post, []);
        $this->assertSame([400, ['ok' => false, 'errors' => ['challenge' => 'failed']]], [$status, $body]);
        $this->assertSame([], $this->sent);
    }

    public function testRefusesAChallengeUsedBefore(): void
    {
        $handler = $this->handler();
        $post = $this->post();
        $this->assertSame(200, $handler->handle($this->server(), $post, [])[0]);
        [$status, $body] = $handler->handle($this->server(), $post, []);
        $this->assertSame([400, ['ok' => false, 'errors' => ['challenge' => 'failed']]], [$status, $body]);
        $this->assertCount(2, $this->sent);
    }

    public function testRefusesAFormPostedTooSoonAfterTheChallenge(): void
    {
        $token = Fixtures::solve($this->challenge());
        $this->now += 1;
        [$status] = $this->handler()->handle($this->server(), [...Fixtures::post(), 'challenge' => $token], []);
        $this->assertSame(400, $status);
        $this->assertSame([], $this->sent);
    }

    public function testLimitsHowOftenOneClientMayPost(): void
    {
        $handler = $this->handler();
        $statuses = [];
        for ($i = 0; $i < 7; $i++) {
            $statuses[] = $handler->handle($this->server(), $this->post(), [])[0];
        }
        $this->assertSame([200, 200, 200, 200, 200, 429, 429], $statuses);
        // Another client is not affected.
        $this->assertSame(200, $handler->handle($this->server(['REMOTE_ADDR' => '198.51.100.9']), $this->post(), [])[0]);
    }

    public function testCountsAnIpv6AddressByItsSlash64(): void
    {
        $this->assertSame(
            Handler::clientKey('2001:db8:1:2:aaaa::1', Fixtures::SECRET),
            Handler::clientKey('2001:db8:1:2:bbbb::9', Fixtures::SECRET),
        );
        $this->assertNotSame(
            Handler::clientKey('2001:db8:1:2::1', Fixtures::SECRET),
            Handler::clientKey('2001:db8:1:3::1', Fixtures::SECRET),
        );
        $this->assertStringNotContainsString('203.0.113.7', Handler::clientKey('203.0.113.7', Fixtures::SECRET));
    }

    public function testLimitsTheEmailsPerHourForEverybody(): void
    {
        $handler = $this->handler();
        $statuses = [];
        for ($i = 0; $i < 102; $i++) {
            $server = $this->server(['REMOTE_ADDR' => '198.51.100.' . ($i + 1)]);
            $statuses[] = $handler->handle($server, $this->post(), [])[0];
        }
        $this->assertSame(100, count(array_filter($statuses, static fn (int $s): bool => $s === 200)));
        $this->assertSame([429, 429], array_slice($statuses, 100));
        // Automatic replies stop much earlier; the enquiries themselves still arrive.
        $this->assertCount(30, array_filter($this->sent, static fn (Mail $mail): bool => $mail->automatic));
    }

    public function testAFailedSendIsA502AndTheLogNeverHoldsWhatTheVisitorTyped(): void
    {
        $this->mailFails = true;
        [$status, $body] = $this->handler()->handle($this->server(), $this->post(), []);
        $this->assertSame([502, ['ok' => false]], [$status, $body]);
        $logged = implode("\n", $this->log);
        $this->assertStringContainsString('sending failed: RuntimeException', $logged);
        $this->assertStringNotContainsString('jane@example.com', $logged);
        $this->assertStringNotContainsString('Jane', $logged);
        $this->assertStringNotContainsString('203.0.113.7', $logged);
    }

    public function testASuccessfulSendLogsNothingPersonal(): void
    {
        $this->handler()->handle($this->server(), $this->post(), []);
        $this->assertSame(['enquiry: sent'], $this->log);
    }

    public function testIssuesAChallengeAndLimitsHowOftenAClientAsksForOne(): void
    {
        $handler = $this->handler();
        [$status, $body] = $handler->issueChallenge($this->server());
        $this->assertSame(200, $status);
        $this->assertSame(Challenge::BITS, $body['bits']);
        for ($i = 0; $i < 29; $i++) {
            $handler->issueChallenge($this->server());
        }
        $this->assertSame(429, $handler->issueChallenge($this->server())[0]);
    }
}
