<?php

namespace Database\Seeders;

use App\Models\HadithCollection;
use App\Models\HadithLanguageDataset;
use App\Models\HadithSource;
use Illuminate\Database\Seeder;

class HadithLanguageDatasetSeeder extends Seeder
{
    public function run(): void
    {
        foreach (config('hadith.dataset_registry', []) as $collectionSlug => $localeConfigs) {
            $collection = HadithCollection::query()
                ->where('slug', $collectionSlug)
                ->first();

            if (! $collection) {
                continue;
            }

            foreach ($localeConfigs as $locale => $dataset) {
                $source = isset($dataset['source'])
                    ? HadithSource::query()->where('slug', $dataset['source'])->first()
                    : null;

                HadithLanguageDataset::query()->updateOrCreate(
                    ['slug' => "{$collectionSlug}-{$locale}"],
                    [
                        'collection_id' => $collection->id,
                        'source_id' => $source?->id,
                        'locale' => $locale,
                        'source_dataset_key' => $dataset['source_dataset_key'] ?? null,
                        'display_name' => $dataset['display_name'] ?? strtoupper($locale),
                        'dataset_kind' => $dataset['dataset_kind'] ?? 'language_specific',
                        'mapping_strategy' => $dataset['mapping_strategy'] ?? 'standalone_source_dataset',
                        'authenticity_level' => $dataset['authenticity_level'] ?? $collection->authenticity_level,
                        'status' => $dataset['status'] ?? 'source_needed',
                        'translator_name' => $dataset['translator_name'] ?? null,
                        'version' => $dataset['version'] ?? null,
                        'notes' => $dataset['notes'] ?? null,
                    ]
                );
            }
        }
    }
}
