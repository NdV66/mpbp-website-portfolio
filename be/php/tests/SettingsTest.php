<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\Settings;
use PHPUnit\Framework\TestCase;

final class SettingsTest extends TestCase
{
    /** @var array<string, mixed> */
    private const SMTP = [
        'smtp_host' => 'smtp.example.com',
        'smtp_user' => 'forms@example.com',
        'smtp_pass' => ' secret ',
        'enquiry_to' => 'office@example.com',
        'enquiry_from' => 'forms@example.com',
        'allowed_origins' => ['https://site.example'],
        'challenge_secret' => 'test-secret-test-secret-test-secret-0123',
    ];

    public function testSendsOverTlsPort465ByDefaultAndKeepsThePasswordAsTyped(): void
    {
        $settings = Settings::fromArray(self::SMTP);
        $this->assertSame(465, $settings->smtpPort);
        $this->assertSame(' secret ', $settings->smtpPass);
        $this->assertSame('smtp', $settings->transport);
    }

    public function testNamesEveryMissingSettingAtOnce(): void
    {
        $this->expectExceptionMessage(
            'Missing settings: smtp_host, smtp_user, smtp_pass, enquiry_to, enquiry_from, challenge_secret, allowed_origins',
        );
        Settings::fromArray([]);
    }

    public function testNeedsNoAccountWhenItOnlyLogs(): void
    {
        $settings = Settings::fromArray(['mail_transport' => 'log']);
        $this->assertSame('log', $settings->transport);
    }

    public function testRefusesAnUnknownTransport(): void
    {
        $this->expectExceptionMessage('mail_transport');
        Settings::fromArray(['mail_transport' => 'pigeon']);
    }

    public function testDropsBlankOrigins(): void
    {
        $settings = Settings::fromArray([...self::SMTP, 'allowed_origins' => [' https://a.example ', '']]);
        $this->assertSame(['https://a.example'], $settings->allowedOrigins);
    }

    public function testRefusesAShortChallengeSecret(): void
    {
        $this->expectExceptionMessage('challenge_secret');
        Settings::fromArray([...self::SMTP, 'challenge_secret' => 'too-short']);
    }
}
