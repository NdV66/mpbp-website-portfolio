<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\Files;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class FilesTest extends TestCase
{
    /** @return array<string, array{0: ?string, 1: string}> */
    public static function heads(): array
    {
        return [
            'jpeg' => ['image/jpeg', "\xFF\xD8\xFF\xE0...."],
            'png' => ['image/png', "\x89PNG\r\n\x1a\n...."],
            'webp' => ['image/webp', 'RIFF0000WEBPVP8 '],
            'heic' => ['image/heic', "\x00\x00\x00\x18ftypheic"],
            'heif brand' => ['image/heic', "\x00\x00\x00\x18ftypmif1"],
            // Images only: no PDF, GIF or AVIF.
            'pdf' => [null, '%PDF-1.7'],
            'gif' => [null, 'GIF89a....'],
            'avif' => [null, "\x00\x00\x00\x18ftypavif"],
            'script' => [null, '<?php echo 1;'],
            'empty' => [null, ''],
        ];
    }

    #[DataProvider('heads')]
    public function testSniffsTheTypeFromTheBytes(?string $expected, string $head): void
    {
        $this->assertSame($expected, Files::sniff($head));
    }

    public function testKeepsAnEndingThatMatchesTheRealType(): void
    {
        $this->assertSame('holiday.jpg', Files::safeName('holiday.JPG', 'image/jpeg'));
        $this->assertSame('door.heif', Files::safeName('door.heif', 'image/heic'));
    }

    public function testReplacesAnEndingThatLies(): void
    {
        $this->assertSame('invoice.jpg', Files::safeName('invoice.exe', 'image/jpeg'));
        $this->assertSame('photo.png', Files::safeName('photo', 'image/png'));
    }

    public function testStripsPathsAndControlOrInvisibleCharacters(): void
    {
        $this->assertSame('door.jpg', Files::safeName('C:\Users\me\door.jpg', 'image/jpeg'));
        $this->assertSame('door.jpg', Files::safeName('../../etc/door.jpg', 'image/jpeg'));
        // U+202E (right-to-left override) can make a name read backwards.
        $this->assertSame('gpj.door.jpg', Files::safeName("\u{202E}gpj.door.jpg", 'image/jpeg'));
        $this->assertSame('attachment.jpg', Files::safeName('.jpg', 'image/jpeg'));
        $this->assertSame('ab.jpg', Files::safeName("a\x00b\n.jpg", 'image/jpeg'));
    }

    public function testShortensAVeryLongName(): void
    {
        $name = Files::safeName(str_repeat('a', 500) . '.jpg', 'image/jpeg');
        $this->assertSame(100 + 4, strlen($name));
    }
}
