<?php

declare(strict_types=1);

namespace Mpbp;

/** What the sender needs to know, read from `config.php` (never from the repo). */
final class Settings
{
    /**
     * @param list<string> $allowedOrigins
     */
    public function __construct(
        public readonly string $transport,
        public readonly string $smtpHost,
        public readonly int $smtpPort,
        public readonly string $smtpUser,
        public readonly string $smtpPass,
        public readonly string $to,
        public readonly string $from,
        public readonly array $allowedOrigins,
        public readonly string $challengeSecret,
    ) {
    }

    /**
     * Fails naming every missing key at once, so a half-filled file is found on the first try.
     *
     * @param array<string, mixed> $config
     */
    public static function fromArray(array $config): self
    {
        $transport = (string) ($config['mail_transport'] ?? 'smtp');
        if ($transport !== 'smtp' && $transport !== 'log') {
            throw new \InvalidArgumentException('mail_transport must be "smtp" or "log"');
        }
        $sends = $transport === 'smtp';
        $missing = [];
        $read = static function (string $key, string $fallback = '') use ($config, $sends, &$missing): string {
            $value = $config[$key] ?? '';
            if (is_string($value) && trim($value) !== '') {
                return $value;
            }
            if ($sends) {
                $missing[] = $key;
            }
            return $fallback;
        };

        $host = trim($read('smtp_host'));
        $user = trim($read('smtp_user'));
        // Not trimmed: a password may start or end with a space.
        $pass = $read('smtp_pass');
        $to = trim($read('enquiry_to', 'to@example.com'));
        $from = trim($read('enquiry_from', 'from@example.com'));
        $secret = trim($read('challenge_secret'));
        if ($sends && $secret !== '' && strlen($secret) < 32) {
            throw new \InvalidArgumentException('challenge_secret must be at least 32 characters');
        }

        $origins = array_values(array_filter(array_map(
            static fn ($origin): string => trim((string) $origin),
            (array) ($config['allowed_origins'] ?? []),
        ), static fn (string $origin): bool => $origin !== ''));
        if ($sends && $origins === []) {
            $missing[] = 'allowed_origins';
        }
        if ($missing !== []) {
            throw new \InvalidArgumentException('Missing settings: ' . implode(', ', $missing));
        }

        return new self(
            $transport,
            $host,
            (int) ($config['smtp_port'] ?? 465),
            $user,
            $pass,
            $to,
            $from,
            $origins,
            $secret,
        );
    }
}
