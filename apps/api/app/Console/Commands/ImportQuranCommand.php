<?php

namespace App\Console\Commands;

use App\Services\Quran\QuranImportService;
use Illuminate\Console\Command;

class ImportQuranCommand extends Command
{
    protected $signature = 'quran:import
        {--surahs=* : Specific surah numbers to import. Imports all 114 when omitted.}
        {--locales=* : Specific translation locales to import. Imports all configured locales when omitted.}
        {--without-transliteration : Skip transliteration import for this run.}';

    protected $description = 'Import Quran surahs, ayahs, and configured translation editions into the local database.';

    public function handle(QuranImportService $importService): int
    {
        $surahs = array_map('intval', (array) $this->option('surahs'));
        $locales = array_filter(array_map('strval', (array) $this->option('locales')));

        $result = $importService->import(
            locales: $locales !== [] ? $locales : null,
            surahNumbers: $surahs !== [] ? $surahs : null,
            withTransliteration: ! (bool) $this->option('without-transliteration'),
        );

        $this->info(sprintf(
            'Imported %d surahs, %d ayahs, and %d ayah text rows%s.',
            $result['surahs'],
            $result['ayahs'],
            $result['texts'],
            $result['with_transliteration'] ? ' with transliteration' : ''
        ));

        $this->line('Locales: ' . implode(', ', $result['locales']));

        return self::SUCCESS;
    }
}
