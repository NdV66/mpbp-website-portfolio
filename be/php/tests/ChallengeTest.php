<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\Challenge;
use PHPUnit\Framework\TestCase;

final class ChallengeTest extends TestCase
{
    private int $now = 1_800_000_000;

    private function challenge(string $secret = Fixtures::SECRET): Challenge
    {
        return new Challenge($secret, fn (): int => $this->now);
    }

    /** Decodes a token, changes it, and encodes it again (signature untouched). */
    private function tamper(string $token, callable $change): string
    {
        $data = json_decode((string) base64_decode(strtr($token, '-_', '+/')), true);
        return rtrim(strtr(base64_encode(json_encode($change($data), JSON_THROW_ON_ERROR)), '+/', '-_'), '=');
    }

    public function testIssuesASignedChallengeThatExpires(): void
    {
        $issued = $this->challenge()->issue();
        $this->assertSame(32, strlen($issued['salt']));
        $this->assertSame($this->now, $issued['issued']);
        $this->assertSame($this->now + Challenge::TTL, $issued['expires']);
        $this->assertSame(Challenge::BITS, $issued['bits']);
        $this->assertNotSame($issued['salt'], $this->challenge()->issue()['salt']);
    }

    public function testAcceptsAGenuineSolutionOnceItIsOldEnough(): void
    {
        $token = Fixtures::solve($this->challenge());
        $this->now += Challenge::MIN_AGE;
        $this->assertNotNull($this->challenge()->verify($token));
    }

    public function testRefusesAFormPostedTooSoon(): void
    {
        $token = Fixtures::solve($this->challenge());
        $this->now += Challenge::MIN_AGE - 1;
        $this->assertNull($this->challenge()->verify($token));
    }

    public function testRefusesAnExpiredChallenge(): void
    {
        $token = Fixtures::solve($this->challenge());
        $this->now += Challenge::TTL + 1;
        $this->assertNull($this->challenge()->verify($token));
    }

    public function testRefusesAWrongNumber(): void
    {
        $token = Fixtures::solve($this->challenge());
        $this->now += 10;
        // The first neighbouring number that really misses the difficulty (most of them do).
        $wrong = $token;
        for ($step = 1; $step < 100; $step++) {
            $candidate = $this->tamper($token, static function (array $data) use ($step): array {
                $data['nonce'] = (string) ((int) $data['nonce'] + $step);
                return $data;
            });
            $data = json_decode((string) base64_decode(strtr($candidate, '-_', '+/')), true);
            if (Challenge::leadingZeroBits(hash('sha256', $data['salt'] . ':' . $data['nonce'], true)) < $data['bits']) {
                $wrong = $candidate;
                break;
            }
        }
        $this->assertNull($this->challenge()->verify($wrong));
    }

    public function testRefusesAnythingTheSignatureDoesNotCover(): void
    {
        $token = Fixtures::solve($this->challenge());
        $this->now += 10;
        foreach ([
            static fn (array $d): array => [...$d, 'bits' => 1],
            static fn (array $d): array => [...$d, 'issued' => $d['issued'] - 100],
            static fn (array $d): array => [...$d, 'expires' => $d['expires'] + 100],
            static fn (array $d): array => [...$d, 'salt' => str_repeat('a', 32)],
            static fn (array $d): array => [...$d, 'signature' => str_repeat('0', 64)],
        ] as $change) {
            $this->assertNull($this->challenge()->verify($this->tamper($token, $change)));
        }
    }

    public function testRefusesAChallengeSignedWithAnotherSecret(): void
    {
        $token = Fixtures::solve($this->challenge('another-secret-another-secret-0000'));
        $this->now += 10;
        $this->assertNull($this->challenge()->verify($token));
    }

    public function testRefusesGarbage(): void
    {
        foreach (['', 'not base64!', base64_encode('[]'), base64_encode('{"salt":1}'), str_repeat('a', 2000)] as $token) {
            $this->assertNull($this->challenge()->verify($token));
        }
    }

    public function testCountsLeadingZeroBits(): void
    {
        $this->assertSame(0, Challenge::leadingZeroBits("\xFF"));
        $this->assertSame(1, Challenge::leadingZeroBits("\x7F"));
        $this->assertSame(7, Challenge::leadingZeroBits("\x01"));
        $this->assertSame(8, Challenge::leadingZeroBits("\x00\xFF"));
        $this->assertSame(13, Challenge::leadingZeroBits("\x00\x04"));
        $this->assertSame(16, Challenge::leadingZeroBits("\x00\x00"));
    }
}
