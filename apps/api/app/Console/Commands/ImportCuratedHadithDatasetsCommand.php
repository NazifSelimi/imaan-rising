<?php

namespace App\Console\Commands;

use App\Models\HadithLanguageDataset;
use App\Services\Hadith\HadeethEncImportService;
use Illuminate\Console\Command;

class ImportCuratedHadithDatasetsCommand extends Command
{
    protected $signature = 'hadith:import-curated
        {--locales=* : Restrict import to specific locales. Imports all source-available curated locales when omitted.}
        {--limit=0 : Maximum hadith records to import per dataset for the current run. Use 0 to import all available records.}';

    protected $description = 'Import standalone curated authentic Hadith language datasets, such as HadeethEnc-supported app languages.';

    public function handle(HadeethEncImportService $importService): int
    {
        $locales = collect((array) $this->option('locales'))
            ->filter(fn ($locale) => is_string($locale) && $locale !== '')
            ->values()
            ->all();

        $limitOption = (int) $this->option('limit');
        $limit = $limitOption > 0 ? $limitOption : null;

        $datasets = HadithLanguageDataset::query()
            ->whereHas('collection', fn ($query) => $query->where('slug', 'encyclopedia'))
            ->where('status', 'source_available')
            ->when($locales !== [], fn ($query) => $query->whereIn('locale', $locales))
            ->orderBy('locale')
            ->get();

        foreach ($datasets as $dataset) {
            $result = $importService->importDataset($dataset, $limit);

            $this->info(sprintf(
                'Imported %d curated hadith records for %s [%s]%s%s.',
                $result['processed'],
                $result['dataset'],
                $result['locale'],
                $result['version'] ? " ({$result['version']})" : '',
                $result['limited'] ? " (limit {$limit})" : ''
            ));
        }

        if ($datasets->isEmpty()) {
            $this->warn('No curated Hadith datasets matched the requested locales.');
        }

        return self::SUCCESS;
    }
}
