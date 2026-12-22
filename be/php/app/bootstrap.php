<?php

declare(strict_types=1);

use Mpbp\Acknowledgement;
use Mpbp\Challenge;
use Mpbp\FileStore;
use Mpbp\Handler;
use Mpbp\LogMailer;
use Mpbp\Settings;
use Mpbp\SmtpMailer;
use Mpbp\Validator;

require __DIR__ . '/vendor/autoload.php';

/**
 * Builds the handler from `config.php` (next to this file, outside the web root, never in git)
 * and `shared.json` (limits and services, generated from the TypeScript). The folder `var/`, where
 * the store keeps its small files, is created on first use.
 */
function mpbp_handler(): Handler
{
    /** @var array<string, mixed> $config */
    $config = require __DIR__ . '/config.php';
    /** @var array{limits: array{maxFiles: int, maxFileSizeMb: int, maxTotalSizeMb: int}, services: array<string, string>, acknowledgement: array{fromName: string, subject: string, text: string}} $shared */
    $shared = json_decode((string) file_get_contents(__DIR__ . '/shared.json'), true, 512, JSON_THROW_ON_ERROR);

    $settings = Settings::fromArray($config);
    return new Handler(
        $settings,
        new Validator($shared['limits'], $shared['services']),
        $settings->transport === 'smtp' ? new SmtpMailer($settings) : new LogMailer(),
        new Challenge($settings->challengeSecret),
        new FileStore(__DIR__ . '/var'),
        $shared['limits']['maxTotalSizeMb'],
        Acknowledgement::fromShared($shared['acknowledgement']),
    );
}
