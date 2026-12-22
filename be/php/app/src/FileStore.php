<?php

declare(strict_types=1);

namespace Mpbp;

/**
 * A Store on plain files in one folder (outside the web root). Shared hosting has no memory between
 * requests but its disk persists. Keys are hashed into file names, so what is on disk is never an
 * address. Old files are swept once an hour.
 */
final class FileStore implements Store
{
    private const KEEP_SECONDS = 86400;
    private const SWEEP_EVERY_SECONDS = 3600;

    public function __construct(private readonly string $directory)
    {
    }

    public function allow(string $key, int $max, int $windowSeconds, int $now): bool
    {
        $handle = $this->open('rate-' . sha1($key));
        if ($handle === null) {
            // Fail open: a full disk must not stop real enquiries; the challenge still applies.
            return true;
        }
        try {
            flock($handle, LOCK_EX);
            $raw = stream_get_contents($handle);
            /** @var mixed $decoded */
            $decoded = json_decode($raw === false ? '' : $raw, true);
            $hits = [];
            foreach (is_array($decoded) ? $decoded : [] as $stamp) {
                if (is_int($stamp) && $stamp > $now - $windowSeconds) {
                    $hits[] = $stamp;
                }
            }
            $allowed = count($hits) < $max;
            if ($allowed) {
                $hits[] = $now;
            }
            ftruncate($handle, 0);
            rewind($handle);
            fwrite($handle, json_encode($hits, JSON_THROW_ON_ERROR));
            return $allowed;
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
            $this->sweep($now);
        }
    }

    public function claim(string $id, int $ttlSeconds, int $now): bool
    {
        if (!$this->ensureDirectory()) {
            return true;
        }
        $path = $this->directory . '/used-' . sha1($id);
        // Creating a file that must not exist is atomic: of two requests only one succeeds.
        $handle = @fopen($path, 'x');
        if ($handle === false) {
            $modified = @filemtime($path);
            if ($modified !== false && $now - $modified <= $ttlSeconds) {
                return false;
            }
            // A stale record of an expired challenge (or one that just vanished): claim it afresh.
            @unlink($path);
            $handle = @fopen($path, 'x');
            if ($handle === false) {
                return false;
            }
        }
        fclose($handle);
        @touch($path, $now);
        return true;
    }

    /** @return resource|null */
    private function open(string $name)
    {
        if (!$this->ensureDirectory()) {
            return null;
        }
        $handle = @fopen($this->directory . '/' . $name, 'c+');
        return $handle === false ? null : $handle;
    }

    private function ensureDirectory(): bool
    {
        return is_dir($this->directory) || @mkdir($this->directory, 0700, true) || is_dir($this->directory);
    }

    /** About once in fifty calls, removes what is older than a day. */
    private function sweep(int $now): void
    {
        // Once an hour at most, but reliably: the privacy policy says how long the files stay.
        $marker = $this->directory . '/swept';
        $last = @filemtime($marker);
        if ($last !== false && $now - $last < self::SWEEP_EVERY_SECONDS) {
            return;
        }
        @touch($marker, $now);
        clearstatcache(true, $marker);
        foreach (glob($this->directory . '/{rate,used}-*', GLOB_BRACE) ?: [] as $file) {
            if ($now - (int) @filemtime($file) > self::KEEP_SECONDS) {
                @unlink($file);
            }
        }
    }
}
