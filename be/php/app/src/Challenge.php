<?php

declare(strict_types=1);

namespace Mpbp;

/**
 * The check that tells a person's browser from a script, with nothing leaving our server and no
 * cookies. When a visitor starts filling in the form, the page asks for a challenge: a random salt
 * that we sign. The browser then searches for a number that makes `sha256("salt:number")` start with
 * a given count of zero bits, which takes it a second or two; a robot sending thousands of
 * enquiries has to pay that every time. The result is posted with the form.
 *
 * It also times the visitor: a form posted sooner than MIN_AGE seconds after the challenge was
 * issued, or later than TTL, is refused. The signature (HMAC with a secret that only the server
 * knows) makes the salt, the times and the difficulty impossible to forge. Nothing is stored here;
 * the single use of a challenge is enforced by the caller (Store::claim).
 */
final class Challenge
{
    public const BITS = 14;
    /** A person needs longer than this to fill in the form. */
    public const MIN_AGE = 3;
    public const TTL = 3600;

    /** @var callable(): int */
    private $clock;

    /**
     * @param callable(): int|null $clock seconds since the epoch; replaced in tests
     */
    public function __construct(private readonly string $secret, ?callable $clock = null)
    {
        $this->clock = $clock ?? static fn (): int => time();
    }

    /**
     * @return array{salt: string, issued: int, expires: int, bits: int, signature: string}
     */
    public function issue(): array
    {
        $salt = bin2hex(random_bytes(16));
        $issued = ($this->clock)();
        $expires = $issued + self::TTL;
        return [
            'salt' => $salt,
            'issued' => $issued,
            'expires' => $expires,
            'bits' => self::BITS,
            'signature' => $this->sign($salt, $issued, $expires, self::BITS),
        ];
    }

    /**
     * Checks a token the form posted: the challenge as issued, plus the number the browser found.
     * Returns the salt (the challenge's identity, to be claimed once) or null when anything is off.
     */
    public function verify(string $token): ?string
    {
        if ($token === '' || strlen($token) > 1024) {
            return null;
        }
        $json = base64_decode(strtr($token, '-_', '+/'), true);
        $data = $json === false ? null : json_decode($json, true);
        if (!is_array($data)) {
            return null;
        }
        $salt = $data['salt'] ?? null;
        $issued = $data['issued'] ?? null;
        $expires = $data['expires'] ?? null;
        $bits = $data['bits'] ?? null;
        $signature = $data['signature'] ?? null;
        $nonce = $data['nonce'] ?? null;
        if (
            !is_string($salt) || !is_int($issued) || !is_int($expires) || !is_int($bits)
            || !is_string($signature) || !is_string($nonce)
            || preg_match('/^[0-9a-f]{32}$/', $salt) !== 1
            || preg_match('/^[0-9]{1,15}$/', $nonce) !== 1
        ) {
            return null;
        }
        if (!hash_equals($this->sign($salt, $issued, $expires, $bits), $signature)) {
            return null;
        }
        $now = ($this->clock)();
        if ($now < $issued + self::MIN_AGE || $now > $expires) {
            return null;
        }
        return self::leadingZeroBits(hash('sha256', $salt . ':' . $nonce, true)) >= $bits ? $salt : null;
    }

    /** How many zero bits a binary string starts with. */
    public static function leadingZeroBits(string $bytes): int
    {
        $count = 0;
        for ($i = 0, $length = strlen($bytes); $i < $length; $i++) {
            $byte = ord($bytes[$i]);
            if ($byte === 0) {
                $count += 8;
                continue;
            }
            return $count + (7 - (int) floor(log($byte, 2)));
        }
        return $count;
    }

    private function sign(string $salt, int $issued, int $expires, int $bits): string
    {
        return hash_hmac('sha256', "v1|{$salt}|{$issued}|{$expires}|{$bits}", $this->secret);
    }
}
