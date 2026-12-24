<?php

namespace App\Console\Commands;

use App\Services\Hadith\HadithImportService;
use Illuminate\Console\Command;

class ImportHadithTranslationsCommand extends Command
{
    protected $signature = 'hadith:import-translations
        {collection? : Collection slug (bukhari or muslim). Imports both when omitted.}
        {--locales=* : Restrict import to specific locales. Imports all configured locales when omitted.}
        {--limit=0 : Maximum hadith translations to import per collection and locale for the current run. Use 0 to import all available records.}';

    protected $description = 'Import non-Arabic hadith translations from configured upstream editions and mark them as review-required by default.';

    public function handle(HadithImportService $importService): int
    {
        $collections = $this->argument('collection')
            ? [(string) $this->argument('collection')]
            : ['bukhari', 'muslim'];

        $locales = collect((array) $this->option('locales'))
            ->filter(fn ($locale) => is_string($locale) && $locale !== '')
            ->values()
            ->all();

        $limitOption = (int) $this->option('limit');
        $limit = $limitOption > 0 ? $limitOption : null;

        foreach ($collections as $collection) {
            $result = $importService->importConfiguredTranslations(
                $collection,
                $locales === [] ? null : $locales,
                $limit
            );

            foreach ($result['locales'] as $locale => $count) {
                $this->info(sprintf(
                    'Imported %d translation records for %s [%s]%s.',
                    $count,
                    $result['collection'],
                    $locale,
                    $result['limited'] ? " (limit {$limit})" : ''
                ));
            }
        }

        return self::SUCCESS;
    }
}
