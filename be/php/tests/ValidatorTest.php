<?php

declare(strict_types=1);

namespace Mpbp\Tests;

use Mpbp\Rejected;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class ValidatorTest extends TestCase
{
    protected function tearDown(): void
    {
        Fixtures::cleanUp();
    }

    /**
     * @param array<string, mixed> $post
     * @param array<string, mixed> $files
     * @return array<string, string>
     */
    private function errors(array $post, array $files = []): array
    {
        try {
            Fixtures::validator()->check($post, $files);
        } catch (Rejected $rejected) {
            return $rejected->errors;
        }
        $this->fail('The enquiry should have been rejected');
    }

    public function testAcceptsAGoodEnquiryAndTidiesIt(): void
    {
        $enquiry = Fixtures::validator()->check(Fixtures::post(), Fixtures::files([['door.JPG', Fixtures::jpeg()]]));
        $this->assertSame('Jane Doe', $enquiry->name);
        $this->assertSame('RG1 1AA', $enquiry->postcode);
        $this->assertSame('Windows', $enquiry->service);
        $this->assertCount(1, $enquiry->attachments);
        $this->assertSame('door.jpg', $enquiry->attachments[0]->filename);
        $this->assertSame('image/jpeg', $enquiry->attachments[0]->contentType);
    }

    public function testNeedsNameServicePostcodeConsentAndOneWayToReply(): void
    {
        $this->assertSame(
            ['name' => 'required', 'phone' => 'required', 'postcode' => 'required', 'service' => 'required', 'consent' => 'required'],
            $this->errors([]),
        );
    }

    public function testEitherPhoneOrEmailIsEnough(): void
    {
        $phoneOnly = [...Fixtures::post(), 'email' => ''];
        $emailOnly = [...Fixtures::post(), 'phone' => ''];
        $this->assertSame('Jane Doe', Fixtures::validator()->check($phoneOnly, [])->name);
        $this->assertSame('Jane Doe', Fixtures::validator()->check($emailOnly, [])->name);
    }

    /** @return array<string, array{0: string, 1: string, 2: string}> */
    public static function badValues(): array
    {
        return [
            'phone' => ['phone', '12345', 'invalid'],
            'phone letters' => ['phone', 'call me', 'invalid'],
            'email' => ['email', 'jane@', 'invalid'],
            'email with two addresses' => ['email', 'a@example.com, b@example.com', 'invalid'],
            'email with a display name' => ['email', 'Jane <jane@example.com>', 'invalid'],
            'postcode' => ['postcode', 'ZZZ', 'invalid'],
            'service not on the list' => ['service', 'spaceships', 'required'],
        ];
    }

    #[DataProvider('badValues')]
    public function testRejectsBadValues(string $field, string $value, string $code): void
    {
        $this->assertSame([$field => $code], $this->errors([...Fixtures::post(), $field => $value]));
    }

    /** @return array<string, array{0: string}> */
    public static function phones(): array
    {
        return [['07700 900123'], ['+44 1491 570000'], ['+44 (0)7700 900123'], ['0044-7700-900-123'], ['01491.570.000']];
    }

    #[DataProvider('phones')]
    public function testAcceptsUkPhoneFormats(string $phone): void
    {
        $this->assertSame($phone, Fixtures::validator()->check([...Fixtures::post(), 'phone' => $phone], [])->phone);
    }

    public function testRejectsControlCharactersInTheSingleLineFields(): void
    {
        foreach (["Jane\r\nBcc: x@evil.example", "Jane\u{202E}", "Jane\u{2028}x"] as $name) {
            $this->assertSame(['text' => 'invalid'], $this->errors([...Fixtures::post(), 'name' => $name]));
        }
    }

    public function testRejectsTooLongText(): void
    {
        $this->assertSame(['text' => 'invalid'], $this->errors([...Fixtures::post(), 'name' => str_repeat('a', 101)]));
        $this->assertSame(['text' => 'invalid'], $this->errors([...Fixtures::post(), 'message' => str_repeat('a', 5001)]));
        $this->assertSame(['text' => 'invalid'], $this->errors([...Fixtures::post(), 'message' => str_repeat('a', 6001)]));
    }

    public function testRejectsAFieldSentAsAList(): void
    {
        $this->assertSame(['text' => 'invalid'], $this->errors([...Fixtures::post(), 'name' => ['a', 'b']]));
    }

    public function testRefusesFilesThatAreNotImagesWhateverTheyAreCalled(): void
    {
        $files = Fixtures::files([['photo.jpg', '<?php system($_GET["c"]);']]);
        $this->assertSame(['files' => 'type'], $this->errors(Fixtures::post(), $files));
        $pdf = Fixtures::files([['plan.pdf', '%PDF-1.7 ...']]);
        $this->assertSame(['files' => 'type'], $this->errors(Fixtures::post(), $pdf));
    }

    public function testLimitsTheNumberOfFiles(): void
    {
        $six = Fixtures::files(array_fill(0, 6, ['a.jpg', Fixtures::jpeg()]));
        $this->assertSame(['files' => 'tooMany'], $this->errors(Fixtures::post(), $six));
        $five = Fixtures::files(array_fill(0, 5, ['a.jpg', Fixtures::jpeg()]));
        $this->assertCount(5, Fixtures::validator()->check(Fixtures::post(), $five)->attachments);
    }

    public function testLimitsFileSizes(): void
    {
        $limits = json_decode((string) file_get_contents(__DIR__ . '/../app/shared.json'), true, 512, JSON_THROW_ON_ERROR)['limits'];
        $one = Fixtures::files([['big.jpg', Fixtures::jpeg($limits['maxFileSizeMb'] * 1024 * 1024 + 1)]]);
        $this->assertSame(['files' => 'tooLarge'], $this->errors(Fixtures::post(), $one));

        $each = intdiv($limits['maxTotalSizeMb'] * 1024 * 1024, 2) + 1;
        $two = Fixtures::files([['a.jpg', Fixtures::jpeg($each)], ['b.jpg', Fixtures::jpeg($each)]]);
        $this->assertSame(['files' => $each > $limits['maxFileSizeMb'] * 1024 * 1024 ? 'tooLarge' : 'totalTooLarge'], $this->errors(Fixtures::post(), $two));
    }

    public function testAnEmptyFileInputIsNotAnAttachment(): void
    {
        $empty = ['files' => ['name' => [''], 'tmp_name' => [''], 'size' => [0], 'error' => [UPLOAD_ERR_NO_FILE], 'type' => ['']]];
        $this->assertSame([], Fixtures::validator()->check(Fixtures::post(), $empty)->attachments);
    }

    public function testAFileThatPhpRefusedForSizeIsTooLarge(): void
    {
        $files = ['files' => ['name' => ['a.jpg'], 'tmp_name' => [''], 'size' => [0], 'error' => [UPLOAD_ERR_INI_SIZE], 'type' => ['']]];
        $this->assertSame(['files' => 'tooLarge'], $this->errors(Fixtures::post(), $files));
    }

    public function testFilesThatWereNotReallyUploadedAreRefused(): void
    {
        $validator = new \Mpbp\Validator(
            ['maxFiles' => 5, 'maxFileSizeMb' => 5, 'maxTotalSizeMb' => 5],
            ['windows' => 'Windows'],
            static fn (): bool => false,
        );
        $this->expectException(Rejected::class);
        $validator->check(Fixtures::post(), Fixtures::files([['a.jpg', Fixtures::jpeg()]]));
    }
}
