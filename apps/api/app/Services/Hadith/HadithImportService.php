<?php

namespace App\Services\Hadith;

use App\Models\HadithCollection;
use App\Models\HadithEntry;
use App\Models\HadithSource;
use App\Models\HadithTranslation;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;

class HadithImportService
{
    public function importCanonicalCollection(string $collectionSlug, ?int $limit = null): array
    {
        $collectionConfig = config("hadith.collections.{$collectionSlug}");

        if (! is_array($collectionConfig)) {
            throw new InvalidArgumentException("Unsupported hadith collection [{$collectionSlug}].");
        }

        $source = HadithSource::query()->where('slug', $collectionConfig['primary_source'])->firstOrFail();
        $collection = HadithCollection::query()->where('slug', $collectionSlug)->firstOrFail();
        $baseUrl = rtrim((string) config("hadith.sources.{$collectionConfig['primary_source']}.base_url"), '/');

        try {
            $englishPayload = Http::acceptJson()->timeout(30)->get(
                "{$baseUrl}/editions/{$collectionConfig['canonical_editions']['english']}.json"
            )->throw()->json();
            $arabicPayload = Http::acceptJson()->timeout(30)->get(
                "{$baseUrl}/editions/{$collectionConfig['canonical_editions']['arabic']}.json"
            )->throw()->json();
        } catch (RequestException $exception) {
            throw new InvalidArgumentException(
                'Unable to fetch canonical hadith editions from upstream source. Upstream status: '
                . ($exception->response?->status() ?? 'unknown')
            );
        }

        $englishHadiths = collect($englishPayload['hadiths'] ?? []);
        $arabicHadiths = collect($arabicPayload['hadiths'] ?? [])->keyBy('hadithnumber');

        $processed = 0;

        foreach ($englishHadiths as $englishHadith) {
            if ($limit !== null && $processed >= $limit) {
                break;
            }

            $hadithNumber = (int) ($englishHadith['hadithnumber'] ?? 0);
            $arabicHadith = $arabicHadiths->get($hadithNumber);

            if (! $hadithNumber || ! is_array($arabicHadith)) {
                continue;
            }

            $bookNumber = (int) ($englishHadith['reference']['book'] ?? $englishHadith['book'] ?? $englishHadith['chapter']['id'] ?? 0);
            $bookName = $englishHadith['chapter']['title'] ?? null;
            $arabicText = trim((string) ($arabicHadith['arabic'] ?? $arabicHadith['text'] ?? ''));

            if ($arabicText === '') {
                continue;
            }

            $canonicalKey = implode(':', [
                $collectionSlug,
                $bookNumber ?: 'bookless',
                $hadithNumber,
                substr(hash('sha256', $this->normalizeArabic($arabicText)), 0, 16),
            ]);

            DB::transaction(function () use (
                $collection,
                $source,
                $englishHadith,
                $bookNumber,
                $bookName,
                $hadithNumber,
                $arabicText,
                $canonicalKey
            ) {
                $entry = HadithEntry::query()->updateOrCreate(
                    ['canonical_key' => $canonicalKey],
                    [
                        'collection_id' => $collection->id,
                        'source_id' => $source->id,
                        'source_reference' => "{$collection->slug}:{$hadithNumber}",
                        'book_number' => $bookNumber ?: null,
                        'book_name' => $bookName,
                        'chapter_number' => isset($englishHadith['chapter']['id']) ? (int) $englishHadith['chapter']['id'] : null,
                        'chapter_name' => $englishHadith['chapter']['title'] ?? null,
                        'hadith_number' => $hadithNumber,
                        'arabic_text' => $arabicText,
                        'grade' => $englishHadith['grades'][0]['grade'] ?? 'Sahih',
                        'grade_source' => $englishHadith['grades'][0]['name'] ?? null,
                        'verification_status' => 'verified',
                        'verification_notes' => 'Canonical Arabic + English imported from trusted authenticated collection source.',
                        'arabic_hash' => hash('sha256', $this->normalizeArabic($arabicText)),
                    ]
                );

                HadithTranslation::query()->updateOrCreate(
                    [
                        'hadith_entry_id' => $entry->id,
                        'locale' => 'en',
                    ],
                    [
                        'source_id' => $source->id,
                        'translator_name' => null,
                        'text' => (string) ($englishHadith['text'] ?? ''),
                        'source_reference' => "{$collection->slug}:{$hadithNumber}",
                        'mapping_status' => 'verified',
                        'mapping_confidence' => 100,
                        'mapping_notes' => 'Imported together with canonical Arabic base record.',
                        'verified_at' => now(),
                    ]
                );
            });

            $processed++;
        }

        return [
            'collection' => $collectionSlug,
            'processed' => $processed,
            'limited' => $limit !== null,
        ];
    }

    public function importConfiguredTranslations(
        string $collectionSlug,
        ?array $locales = null,
        ?int $limit = null
    ): array {
        $collectionConfig = config("hadith.collections.{$collectionSlug}");

        if (! is_array($collectionConfig)) {
            throw new InvalidArgumentException("Unsupported hadith collection [{$collectionSlug}].");
        }

        $source = HadithSource::query()->where('slug', $collectionConfig['primary_source'])->firstOrFail();
        $collection = HadithCollection::query()->where('slug', $collectionSlug)->firstOrFail();
        $baseUrl = rtrim((string) config("hadith.sources.{$collectionConfig['primary_source']}.base_url"), '/');
        $translationEditions = collect($collectionConfig['translation_editions'] ?? []);

        if ($locales !== null) {
            $translationEditions = $translationEditions->only($locales);
        }

        $results = [];

        foreach ($translationEditions as $locale => $editionName) {
            if ($locale === 'en') {
                continue;
            }

            try {
                $payload = Http::acceptJson()
                    ->timeout(30)
                    ->get("{$baseUrl}/editions/{$editionName}.json")
                    ->throw()
                    ->json();
            } catch (RequestException $exception) {
                throw new InvalidArgumentException(
                    "Unable to fetch hadith translation edition [{$editionName}] from upstream source. Upstream status: "
                    . ($exception->response?->status() ?? 'unknown')
                );
            }

            $hadiths = collect($payload['hadiths'] ?? []);
            $processed = 0;

            foreach ($hadiths as $translatedHadith) {
                if ($limit !== null && $processed >= $limit) {
                    break;
                }

                $hadithNumber = (int) ($translatedHadith['hadithnumber'] ?? 0);
                if (! $hadithNumber) {
                    continue;
                }

                $bookNumber = (int) ($translatedHadith['reference']['book'] ?? $translatedHadith['book'] ?? $translatedHadith['chapter']['id'] ?? 0);

                $entry = HadithEntry::query()
                    ->where('collection_id', $collection->id)
                    ->where('hadith_number', $hadithNumber)
                    ->when($bookNumber > 0, fn ($query) => $query->where('book_number', $bookNumber))
                    ->first();

                if (! $entry) {
                    continue;
                }

                $text = trim((string) ($translatedHadith['text'] ?? ''));
                if ($text === '') {
                    continue;
                }

                HadithTranslation::query()->updateOrCreate(
                    [
                        'hadith_entry_id' => $entry->id,
                        'locale' => $locale,
                    ],
                    [
                        'source_id' => $source->id,
                        'translator_name' => null,
                        'text' => $text,
                        'source_reference' => "{$collectionSlug}:{$editionName}:{$hadithNumber}",
                        'mapping_status' => 'needs_review',
                        'mapping_confidence' => 60,
                        'mapping_notes' => 'Imported from the same authenticated upstream collection edition and matched by collection/book/hadith number. Manual review still required before publishing.',
                        'verified_at' => null,
                    ]
                );

                $processed++;
            }

            $results[$locale] = $processed;
        }

        return [
            'collection' => $collectionSlug,
            'locales' => $results,
            'limited' => $limit !== null,
        ];
    }

    private function normalizeArabic(string $text): string
    {
        $normalized = preg_replace('/[\x{064B}-\x{065F}\x{0670}\s]+/u', '', $text);

        return mb_strtolower($normalized ?? $text);
    }
}
