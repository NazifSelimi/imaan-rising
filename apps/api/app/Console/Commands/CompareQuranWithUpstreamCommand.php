<?php

namespace App\Console\Commands;

use App\Services\Quran\QuranComparisonService;
use Illuminate\Console\Command;

class CompareQuranWithUpstreamCommand extends Command
{
    protected $signature = 'quran:compare-upstream
        {--surahs=* : Specific surah numbers to compare. Defaults to 1 when omitted.}
        {--locales=* : Specific locales to compare. Defaults to all configured locales when omitted.}
        {--without-transliteration : Skip transliteration comparison for this run.}
        {--show-all : Print every mismatch instead of the first few.}';

    protected $description = 'Compare the DB-backed Quran response against direct upstream Quran provider responses.';

    public function handle(QuranComparisonService $comparisonService): int
    {
        $surahs = collect((array) $this->option('surahs'))
            ->map(fn (mixed $value) => (int) $value)
            ->filter(fn (int $surah) => $surah >= 1 && $surah <= 114)
            ->values();

        if ($surahs->isEmpty()) {
            $surahs = collect([1]);
        }

        $locales = collect((array) $this->option('locales'))
            ->map(fn (mixed $value) => strtolower(trim((string) $value)))
            ->filter()
            ->values();

        if ($locales->isEmpty()) {
            $locales = collect(array_keys(config('quran.locales', [])));
        }

        $withTransliteration = ! (bool) $this->option('without-transliteration');
        $showAll = (bool) $this->option('show-all');
        $failed = false;

        foreach ($surahs as $surah) {
            foreach ($locales as $locale) {
                $result = $comparisonService->compareSurah($surah, $locale, $withTransliteration);

                if ($result['matches']) {
                    $this->info(sprintf('PASS surah %d locale %s', $surah, $locale));
                    continue;
                }

                $failed = true;
                $this->error(sprintf(
                    'FAIL surah %d locale %s (%d mismatch%s)',
                    $surah,
                    $locale,
                    $result['mismatch_count'],
                    $result['mismatch_count'] === 1 ? '' : 'es'
                ));

                $mismatches = $showAll ? $result['mismatches'] : array_slice($result['mismatches'], 0, 5);

                foreach ($mismatches as $mismatch) {
                    $this->line(json_encode($mismatch, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
                }

                if (! $showAll && $result['mismatch_count'] > count($mismatches)) {
                    $this->line(sprintf('...and %d more mismatch(es)', $result['mismatch_count'] - count($mismatches)));
                }
            }
        }

        return $failed ? self::FAILURE : self::SUCCESS;
    }
}
