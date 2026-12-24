<?php

namespace App\Console\Commands;

use App\Models\HadithEntry;
use App\Models\HadithTranslation;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ResetHadithCurationCommand extends Command
{
    protected $signature = 'hadith:reset-curation
        {--keep-metadata : Keep hadith source and collection records and only remove imported hadith entries/translations.}';

    protected $description = 'Remove imported hadith curation records so canonical and translation imports can be rerun cleanly.';

    public function handle(): int
    {
        DB::transaction(function () {
            HadithTranslation::query()->delete();
            HadithEntry::query()->delete();
        });

        $this->info('Deleted imported hadith entries and translations.');

        if ($this->option('keep-metadata')) {
            $this->info('Kept hadith source and collection metadata intact.');
        }

        return self::SUCCESS;
    }
}
