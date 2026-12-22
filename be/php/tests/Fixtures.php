<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\Acknowledgement;
use Mpbp\Settings;
use Mpbp\Validator;

/** Shared test data: a valid form, fake uploads, and the real shared limits and services. */
final class Fixtures
{
    public const SECRET = 'test-secret-test-secret-test-secret-0123';

    /** @var list<string> */
    private static array $temporary = [];
    /** @var list<string> */
    private static array $directories = [];

    public static function validator(): Validator
    {
        /** @var array{limits: array{maxFiles: int, maxFileSizeMb: int, maxTotalSizeMb: int}, services: array<string, string>} $shared */
        $shared = json_decode((string) file_get_contents(__DIR__ . '/../app/shared.json'), true, 512, JSON_THROW_ON_ERROR);
        return new Validator($shared['limits'], $shared['services'], static fn (): bool => true);
    }

    public static function acknowledgement(): Acknowledgement
    {
        /** @var array{acknowledgement: array{fromName: string, subject: string, text: string}} $shared */
        $shared = json_decode((string) file_get_contents(__DIR__ . '/../app/shared.json'), true, 512, JSON_THROW_ON_ERROR);
        return Acknowledgement::fromShared($shared['acknowledgement']);
    }

    public static function settings(): Settings
    {
        return Settings::fromArray([
            'smtp_host' => 'smtp.example.com',
            'smtp_user' => 'forms@example.com',
            'smtp_pass' => 'secret',
            'enquiry_to' => 'office@example.com',
            'enquiry_from' => 'forms@example.com',
            'allowed_origins' => ['https://site.example'],
            'challenge_secret' => self::SECRET,
        ]);
    }

    /** @return array<string, string> */
    public static function post(): array
    {
        return [
            'name' => 'Jane Doe',
            'phone' => '07700 900123',
            'email' => 'jane@example.com',
            'postcode' => 'rg11aa',
            'service' => 'windows',
            'message' => 'Sash windows, five of them.',
            'consent' => 'yes',
        ];
    }

    /**
     * A `$_FILES` array for `files[]` from (name, content) pairs.
     *
     * @param list<array{0: string, 1: string}> $uploads
     * @return array<string, mixed>
     */
    public static function files(array $uploads): array
    {
        $field = ['name' => [], 'tmp_name' => [], 'size' => [], 'error' => [], 'type' => []];
        foreach ($uploads as [$name, $content]) {
            $path = (string) tempnam(sys_get_temp_dir(), 'mpbp');
            file_put_contents($path, $content);
            self::$temporary[] = $path;
            $field['name'][] = $name;
            $field['tmp_name'][] = $path;
            $field['size'][] = strlen($content);
            $field['error'][] = UPLOAD_ERR_OK;
            $field['type'][] = 'application/octet-stream';
        }
        return ['files' => $field];
    }

    public static function cleanUp(): void
    {
        foreach (self::$temporary as $path) {
            @unlink($path);
        }
        self::$temporary = [];
        foreach (self::$directories as $directory) {
            foreach (glob($directory . '/*') ?: [] as $file) {
                @unlink($file);
            }
            @rmdir($directory);
        }
        self::$directories = [];
    }

    public static function jpeg(int $bytes = 100): string
    {
        return "\xFF\xD8\xFF\xE0" . str_repeat('x', max(0, $bytes - 4));
    }

    /**
     * What the browser would post: the issued challenge plus a number that satisfies it.
     */
    public static function solve(\Mpbp\Challenge $challenge): string
    {
        $issued = $challenge->issue();
        for ($nonce = 0;; $nonce++) {
            if (\Mpbp\Challenge::leadingZeroBits(hash('sha256', $issued['salt'] . ':' . $nonce, true)) >= $issued['bits']) {
                break;
            }
        }
        return rtrim(strtr(base64_encode(json_encode([...$issued, 'nonce' => (string) $nonce], JSON_THROW_ON_ERROR)), '+/', '-_'), '=');
    }

    public static function temporaryDirectory(): string
    {
        $path = sys_get_temp_dir() . '/mpbp-' . bin2hex(random_bytes(6));
        self::$directories[] = $path;
        return $path;
    }
}
