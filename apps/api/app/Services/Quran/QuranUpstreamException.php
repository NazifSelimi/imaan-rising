<?php

namespace App\Services\Quran;

use RuntimeException;

class QuranUpstreamException extends RuntimeException
{
    public static function requestFailed(?int $status = null): self
    {
        $message = 'Unable to fetch Quran data from upstream provider.';

        if ($status !== null) {
            $message .= " Upstream status: {$status}.";
        }

        return new self($message);
    }

    public static function mappingMismatch(string $message): self
    {
        return new self("Quran upstream mapping mismatch: {$message}");
    }
}
