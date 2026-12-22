<?php

declare(strict_types=1);

namespace Mpbp;

/** What we accept as an attachment, judged by the bytes of the file and never by its name. */
final class Files
{
    /** Endings a file of each accepted type may keep; the first is used otherwise. */
    private const EXTENSIONS = [
        'image/jpeg' => ['jpg', 'jpeg'],
        'image/png' => ['png'],
        'image/webp' => ['webp'],
        'image/heic' => ['heic', 'heif'],
    ];

    private const HEIC_BRANDS = ['heic', 'heix', 'hevc', 'heif', 'mif1', 'msf1'];

    /** Content type from the first bytes of a file; null for anything we do not accept. */
    public static function sniff(string $head): ?string
    {
        if (str_starts_with($head, "\xFF\xD8\xFF")) {
            return 'image/jpeg';
        }
        if (str_starts_with($head, "\x89PNG\r\n\x1a\n")) {
            return 'image/png';
        }
        if (substr($head, 0, 4) === 'RIFF' && substr($head, 8, 4) === 'WEBP') {
            return 'image/webp';
        }
        if (substr($head, 4, 4) === 'ftyp' && in_array(substr($head, 8, 4), self::HEIC_BRANDS, true)) {
            return 'image/heic';
        }
        return null;
    }

    /**
     * The file name without any path, control or invisible formatting characters (the latter can
     * make a name read backwards), and with an ending that matches what the file really is: a mail
     * program picks the application by the ending.
     */
    public static function safeName(string $name, string $contentType): string
    {
        $tail = mb_substr($name, -300, null, 'UTF-8');
        $parts = preg_split('#[\\\\/]#u', $tail) ?: [''];
        $base = (string) end($parts);
        $clean = trim((string) preg_replace('/[\p{Cc}\p{Cf}"<>:|?*]/u', '', $base));
        $dot = mb_strrpos($clean, '.', 0, 'UTF-8');
        $stem = $dot !== false ? mb_substr($clean, 0, $dot, 'UTF-8') : $clean;
        $stem = mb_substr(ltrim($stem, '.'), 0, 100, 'UTF-8');
        $given = $dot !== false ? strtolower(mb_substr($clean, $dot + 1, null, 'UTF-8')) : '';
        $allowed = self::EXTENSIONS[$contentType] ?? [];
        $ending = in_array($given, $allowed, true) ? $given : ($allowed[0] ?? 'bin');
        return ($stem !== '' ? $stem : 'attachment') . '.' . $ending;
    }
}
