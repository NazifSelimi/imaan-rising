<?php

namespace Database\Seeders;

use App\Models\QuranEdition;
use App\Models\QuranSource;
use Illuminate\Database\Seeder;

class QuranEditionSeeder extends Seeder
{
    public function run(): void
    {
        foreach (config('quran.base_editions', []) as $edition) {
            $this->upsertEdition($edition);
        }

        foreach (config('quran.locales', []) as $locale => $edition) {
            $this->upsertEdition([
                'source' => $edition['provider'] ?? 'alquran_cloud',
                'identifier' => $edition['identifier'] ?? $edition['translation_edition'] ?? $locale,
                'locale' => $locale,
                'language_name' => $edition['label'] ?? strtoupper($locale),
                'text_type' => 'translation',
                'name' => sprintf('%s Translation', $edition['label'] ?? strtoupper($locale)),
                'translator_name' => $edition['translator_name'] ?? null,
                'version' => $edition['version'] ?? null,
                'is_default' => $locale === config('quran.default_locale', 'en'),
                'status' => $edition['status'] ?? 'ready',
                'notes' => $edition['notes'] ?? null,
            ]);
        }
    }

    private function upsertEdition(array $edition): void
    {
        $source = QuranSource::query()->where('slug', $edition['source'] ?? null)->first();

        QuranEdition::query()->updateOrCreate(
            ['identifier' => $edition['identifier']],
            [
                'source_id' => $source?->id,
                'locale' => $edition['locale'],
                'language_name' => $edition['language_name'] ?? null,
                'text_type' => $edition['text_type'] ?? 'translation',
                'name' => $edition['name'],
                'translator_name' => $edition['translator_name'] ?? null,
                'version' => $edition['version'] ?? null,
                'is_default' => (bool) ($edition['is_default'] ?? false),
                'status' => $edition['status'] ?? 'ready',
                'notes' => $edition['notes'] ?? null,
            ]
        );
    }
}
