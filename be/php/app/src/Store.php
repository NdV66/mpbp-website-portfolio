<?php

declare(strict_types=1);

namespace Mpbp;

/**
 * The little memory the sender needs between requests: how often a client has posted, and which
 * challenges were already used. It keeps no address, no name and nothing the visitor typed.
 */
interface Store
{
    /**
     * Counts a hit under `$key` and tells whether it is within `$max` hits per `$windowSeconds`.
     * A refused hit is not counted.
     */
    public function allow(string $key, int $max, int $windowSeconds, int $now): bool;

    /** True the first time an id is claimed within `$ttlSeconds`, false for every repeat. */
    public function claim(string $id, int $ttlSeconds, int $now): bool;
}
