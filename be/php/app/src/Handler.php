<?php

declare(strict_types=1);

namespace Mpbp;

/**
 * `POST /api/enquiry`, the whole decision in one place and free of PHP's globals so it can be
 * tested. Nothing is stored about the enquiry, and what visitors type is never written to the log.
 *
 * Protection, in the order it runs, all of it on this server: the `Origin` must be our site, the
 * body must be a form of a sane size, a robot's hidden field makes it look successful and send
 * nothing, a client may post only a few times in a while, the fields are checked, then the
 * challenge (a small computation the browser did, see Challenge) must be genuine, fresh, old enough
 * to rule out a script, and unused; finally a limit on e-mails per hour for everybody together.
 */
final class Handler
{
    /** Posts per client in the window: a person with typos needs a few, a robot many. */
    private const CLIENT_MAX = 5;
    private const CLIENT_WINDOW = 600;
    /** E-mails per hour from everybody together: protects the mailbox from many addresses at once. */
    private const SEND_MAX = 100;
    /** Fewer for the automatic replies: they go to an address anyone can type in. */
    private const REPLY_MAX = 30;
    private const SEND_WINDOW = 3600;
    private const EXTRA_BYTES = 256 * 1024;
    private const MB = 1024 * 1024;

    /** @var callable(string): void */
    private $log;
    /** @var callable(): int */
    private $clock;

    /**
     * @param callable(string): void|null $log
     * @param callable(): int|null $clock
     */
    public function __construct(
        private readonly Settings $settings,
        private readonly Validator $validator,
        private readonly Mailer $mailer,
        private readonly Challenge $challenge,
        private readonly Store $store,
        private readonly int $maxTotalSizeMb,
        private readonly Acknowledgement $acknowledgement,
        ?callable $log = null,
        ?callable $clock = null,
    ) {
        $this->log = $log ?? static function (string $line): void {
            error_log($line);
        };
        $this->clock = $clock ?? static fn (): int => time();
    }

    /**
     * What a client's limits are counted by: an IPv4 address as it is, an IPv6 address by its /64
     * (one person can pick any address within it), then hashed with a secret so that no address is
     * ever kept.
     */
    public static function clientKey(string $ip, string $secret): string
    {
        $packed = @inet_pton($ip);
        if ($packed !== false && strlen($packed) === 16) {
            $ip = bin2hex(substr($packed, 0, 8));
        }
        return hash_hmac('sha256', $ip, $secret);
    }

    /**
     * @param array<string, mixed> $server
     * @param array<string, mixed> $post
     * @param array<string, mixed> $files
     * @return array{0: int, 1: array<string, mixed>} the status and the JSON body
     */
    public function handle(array $server, array $post, array $files): array
    {
        $origin = (string) ($server['HTTP_ORIGIN'] ?? '');
        // Browsers always send Origin with a POST, so a missing one is not our form.
        if ($this->settings->allowedOrigins !== [] && !in_array($origin, $this->settings->allowedOrigins, true)) {
            return $this->refuse(403, 'origin');
        }
        if (!str_starts_with((string) ($server['CONTENT_TYPE'] ?? ''), 'multipart/form-data')) {
            return $this->refuse(415, 'content type');
        }
        $length = (int) ($server['CONTENT_LENGTH'] ?? 0);
        // Over `post_max_size`, PHP throws the whole body away and leaves both arrays empty.
        if ($length > $this->maxTotalSizeMb * self::MB + self::EXTRA_BYTES || ($length > 0 && $post === [] && $files === [])) {
            return $this->refuse(413, 'too large');
        }

        // The hidden field only robots fill in: look successful, send nothing.
        if (trim((string) ($post['website'] ?? '')) !== '') {
            return [200, ['ok' => true]];
        }

        $now = ($this->clock)();
        $client = self::clientKey((string) ($server['REMOTE_ADDR'] ?? ''), $this->settings->challengeSecret);
        if (!$this->store->allow('post:' . $client, self::CLIENT_MAX, self::CLIENT_WINDOW, $now)) {
            return $this->refuse(429, 'rate limit');
        }

        try {
            $enquiry = $this->validator->check($post, $files);
        } catch (Rejected $rejected) {
            return [400, ['ok' => false, 'errors' => $rejected->errors]];
        }

        // After the field checks, so a typo does not cost the visitor a challenge.
        $token = is_string($post['challenge'] ?? null) ? $post['challenge'] : '';
        $id = $this->challenge->verify($token);
        if ($id === null || !$this->store->claim('challenge:' . $id, Challenge::TTL, $now)) {
            return $this->refuse(400, 'challenge', ['errors' => ['challenge' => 'failed']]);
        }

        if (!$this->store->allow('send', self::SEND_MAX, self::SEND_WINDOW, $now)) {
            return $this->refuse(429, 'hourly send limit');
        }

        try {
            $this->mailer->send(Mail::compose($enquiry, $this->settings, $this->acknowledgement->fromName));
        } catch (\Throwable $error) {
            // The kind of error only: a message may quote what was posted.
            ($this->log)('enquiry: sending failed: ' . $error::class);
            return [502, ['ok' => false]];
        }
        ($this->log)('enquiry: sent');

        // The enquiry has arrived: a failed automatic reply must not tell the visitor otherwise.
        $reply = Mail::acknowledge($enquiry, $this->settings, $this->acknowledgement);
        if ($reply !== null && $this->store->allow('acknowledgement', self::REPLY_MAX, self::SEND_WINDOW, $now)) {
            try {
                $this->mailer->send($reply);
            } catch (\Throwable $error) {
                ($this->log)('enquiry: automatic reply failed: ' . $error::class);
            }
        }
        return [200, ['ok' => true]];
    }

    /**
     * `GET /api/challenge`: a fresh challenge, limited per client so it cannot be used to fill the disk.
     *
     * @param array<string, mixed> $server
     * @return array{0: int, 1: array<string, mixed>}
     */
    public function issueChallenge(array $server): array
    {
        $client = self::clientKey((string) ($server['REMOTE_ADDR'] ?? ''), $this->settings->challengeSecret);
        if (!$this->store->allow('challenge:' . $client, 30, self::CLIENT_WINDOW, ($this->clock)())) {
            return $this->refuse(429, 'challenge rate limit');
        }
        return [200, $this->challenge->issue()];
    }

    /**
     * @param array<string, mixed> $extra
     * @return array{0: int, 1: array<string, mixed>}
     */
    private function refuse(int $status, string $reason, array $extra = []): array
    {
        // No address and nothing the visitor typed: only why, to make an attack visible.
        ($this->log)("enquiry: refused ({$reason})");
        return [$status, ['ok' => false] + $extra];
    }
}
