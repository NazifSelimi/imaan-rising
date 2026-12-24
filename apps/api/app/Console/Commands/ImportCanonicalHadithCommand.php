<?php

namespace App\Console\Commands;

use App\Services\Hadith\HadithImportService;
use Illuminate\Console\Command;

class ImportCanonicalHadithCommand extends Command
{
    protected $signature = 'hadith:import-canonical
        {collection? : Collection slug (bukhari or muslim). Imports both when omitted.}
        {--limit=0 : Maximum hadiths to import per collection for the current run. Use 0 to import all available records.}';

    protected $description = 'Import canonical authenticated hadith base records (Arabic + English) for curated multilingual review.';

    public function handle(HadithImportService $importService): int
    {
        $collections = $this->argument('collection')
            ? [(string) $this->argument('collection')]
            : ['bukhari', 'muslim'];

        $limitOption = (int) $this->option('limit');
        $limit = $limitOption > 0 ? $limitOption : null;

        foreach ($collections as $collection) {
            $result = $importService->importCanonicalCollection($collection, $limit);
            $this->info(sprintf(
                'Imported %d canonical hadiths for %s%s.',
                $result['processed'],
                $result['collection'],
                $result['limited'] ? " (limit {$limit})" : ''
            ));
        }

        return self::SUCCESS;
    }
}
