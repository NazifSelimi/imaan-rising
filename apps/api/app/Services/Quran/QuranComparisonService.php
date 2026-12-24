<?php

namespace App\Services\Quran;

class QuranComparisonService
{
    public function __construct(private readonly QuranService $quranService)
    {
    }

    public function compareSurah(int $surahNumber, string $locale, bool $withTransliteration = true): array
    {
        $backendPayload = $this->quranService->surah($surahNumber, $locale, $withTransliteration);
        $upstreamPayload = $this->quranService->surahFromUpstream($surahNumber, $locale, $withTransliteration);

        $mismatches = [];

        $surahFields = [
            'number',
            'name',
            'english_name',
            'english_name_translation',
            'revelation_type',
            'ayah_count',
        ];

        foreach ($surahFields as $field) {
            if (($backendPayload['data']['surah'][$field] ?? null) !== ($upstreamPayload['data']['surah'][$field] ?? null)) {
                $mismatches[] = [
                    'type' => 'surah_field',
                    'field' => $field,
                    'backend' => $backendPayload['data']['surah'][$field] ?? null,
                    'upstream' => $upstreamPayload['data']['surah'][$field] ?? null,
                ];
            }
        }

        $metaFields = [
            'requested_locale',
            'effective_locale',
            'used_fallback',
            'translation_edition',
            'transliteration_edition',
        ];

        foreach ($metaFields as $field) {
            if (($backendPayload['meta'][$field] ?? null) !== ($upstreamPayload['meta'][$field] ?? null)) {
                $mismatches[] = [
                    'type' => 'meta_field',
                    'field' => $field,
                    'backend' => $backendPayload['meta'][$field] ?? null,
                    'upstream' => $upstreamPayload['meta'][$field] ?? null,
                ];
            }
        }

        $backendAyahs = collect($backendPayload['data']['ayahs'] ?? [])->keyBy('number_in_surah');
        $upstreamAyahs = collect($upstreamPayload['data']['ayahs'] ?? [])->keyBy('number_in_surah');

        if ($backendAyahs->count() !== $upstreamAyahs->count()) {
            $mismatches[] = [
                'type' => 'ayah_count',
                'backend' => $backendAyahs->count(),
                'upstream' => $upstreamAyahs->count(),
            ];
        }

        $ayahFields = [
            'number',
            'number_in_surah',
            'juz',
            'page',
            'hizb_quarter',
            'text',
            'translation',
            'transliteration',
        ];

        $allAyahNumbers = $backendAyahs->keys()->merge($upstreamAyahs->keys())->unique()->sort()->values();

        foreach ($allAyahNumbers as $ayahNumber) {
            $backendAyah = $backendAyahs->get($ayahNumber);
            $upstreamAyah = $upstreamAyahs->get($ayahNumber);

            if (! is_array($backendAyah) || ! is_array($upstreamAyah)) {
                $mismatches[] = [
                    'type' => 'missing_ayah',
                    'ayah' => $ayahNumber,
                    'backend_present' => is_array($backendAyah),
                    'upstream_present' => is_array($upstreamAyah),
                ];
                continue;
            }

            foreach ($ayahFields as $field) {
                if (($backendAyah[$field] ?? null) !== ($upstreamAyah[$field] ?? null)) {
                    $mismatches[] = [
                        'type' => 'ayah_field',
                        'ayah' => $ayahNumber,
                        'field' => $field,
                        'backend' => $backendAyah[$field] ?? null,
                        'upstream' => $upstreamAyah[$field] ?? null,
                    ];
                }
            }
        }

        return [
            'surah' => $surahNumber,
            'locale' => $locale,
            'with_transliteration' => $withTransliteration,
            'matches' => $mismatches === [],
            'mismatch_count' => count($mismatches),
            'mismatches' => $mismatches,
        ];
    }
}
