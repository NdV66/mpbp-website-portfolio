<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\FileStore;
use PHPUnit\Framework\TestCase;

final class FileStoreTest extends TestCase
{
    protected function tearDown(): void
    {
        Fixtures::cleanUp();
    }

    private function store(): FileStore
    {
        return new FileStore(Fixtures::temporaryDirectory());
    }

    public function testAllowsUpToTheLimitInTheWindowThenRefuses(): void
    {
        $store = $this->store();
        for ($i = 0; $i < 3; $i++) {
            $this->assertTrue($store->allow('a', 3, 600, 1000 + $i));
        }
        $this->assertFalse($store->allow('a', 3, 600, 1010));
    }

    public function testARefusedHitIsNotCountedAndTheWindowSlides(): void
    {
        $store = $this->store();
        $this->assertTrue($store->allow('a', 1, 600, 1000));
        $this->assertFalse($store->allow('a', 1, 600, 1100));
        $this->assertFalse($store->allow('a', 1, 600, 1599));
        // 600 s after the one counted hit, not after the refused ones.
        $this->assertTrue($store->allow('a', 1, 600, 1601));
    }

    public function testKeysAreIndependent(): void
    {
        $store = $this->store();
        $this->assertTrue($store->allow('a', 1, 600, 1000));
        $this->assertTrue($store->allow('b', 1, 600, 1000));
        $this->assertFalse($store->allow('a', 1, 600, 1001));
    }

    public function testClaimsAnIdOnlyOnce(): void
    {
        $store = $this->store();
        $this->assertTrue($store->claim('x', 3600, 1000));
        $this->assertFalse($store->claim('x', 3600, 1001));
        $this->assertTrue($store->claim('y', 3600, 1001));
    }

    public function testAnOldClaimCanBeMadeAgain(): void
    {
        $store = $this->store();
        $this->assertTrue($store->claim('x', 3600, 1000));
        $this->assertTrue($store->claim('x', 3600, 1000 + 3601));
    }

    public function testNothingOnDiskIsReadableAsAKey(): void
    {
        $directory = Fixtures::temporaryDirectory();
        $store = new FileStore($directory);
        $store->allow('post:203.0.113.7', 5, 600, 1000);
        $store->claim('challenge:abc', 3600, 1000);
        foreach (glob($directory . '/*') ?: [] as $file) {
            $this->assertStringNotContainsString('203.0.113.7', $file);
            $this->assertStringNotContainsString('abc', basename($file));
        }
    }

    public function testSweepsOldFilesOnceAnHour(): void
    {
        $directory = Fixtures::temporaryDirectory();
        $store = new FileStore($directory);
        $now = time();
        if (!is_dir($directory)) {
            mkdir($directory, 0700, true);
        }
        $old = static function () use ($directory, $now): string {
            $path = $directory . '/rate-' . bin2hex(random_bytes(8));
            touch($path, $now - 90000);
            return $path;
        };

        $first = $old();
        $store->allow('a', 5, 600, $now);
        $this->assertFileDoesNotExist($first);

        $second = $old();
        $store->allow('a', 5, 600, $now + 60);
        $this->assertFileExists($second);
        $store->allow('a', 5, 600, $now + 3600);
        clearstatcache();
        $this->assertFileDoesNotExist($second);
    }

    public function testFailsOpenWhenTheFolderCannotBeUsed(): void
    {
        $blocker = (string) tempnam(sys_get_temp_dir(), 'mpbp');
        $store = new FileStore($blocker . '/inside');
        $this->assertTrue($store->allow('a', 1, 600, 1000));
        $this->assertTrue($store->claim('x', 3600, 1000));
        @unlink($blocker);
    }
}
