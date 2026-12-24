<?php

namespace App\Services\Quran;

use App\Models\QuranAyah;
use App\Models\QuranAyahText;
use App\Models\QuranEdition;
use App\Models\QuranSource;
use App\Models\QuranSurah;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;

class QuranImportService
{
    public function import(?array $locales = null, ?array $surahNumbers = null, bool $withTransliteration = true): array
    {
        $localesToImport = collect($locales ?: array_keys(config('quran.locales', [])))
            ->map(fn (string $locale) => strtolower(trim($locale)))
            ->filter(fn (string $locale) => $locale !== '')
            ->unique()
            ->values();

        $surahsToImport = collect($surahNumbers ?: range(1, 114))
            ->map(fn (int|string $surah) => (int) $surah)
            ->filter(fn (int $surah) => $surah >= 1 && $surah <= 114)
            ->unique()
            ->values();

        if ($surahsToImport->isEmpty()) {
            throw new InvalidArgumentException('At least one valid surah number is required for Quran import.');
        }

        $arabicEdition = QuranEdition::query()->where('identifier', 'ar.quran')->firstOrFail();
        $transliterationEdition = $withTransliteration
            ? QuranEdition::query()->where('identifier', (string) config('quran.transliteration_edition'))->first()
            : null;

        $localesByEdition = $localesToImport->mapWithKeys(function (string $locale) {
            $identifier = (string) (config("quran.locales.{$locale}.identifier")
                ?? config("quran.locales.{$locale}.translation_edition")
                ?? $locale);

            $edition = QuranEdition::query()->where('identifier', $identifier)->first();

            if (! $edition) {
                throw new InvalidArgumentException("Quran edition [{$identifier}] is not seeded for locale [{$locale}].");
            }

            return [$locale => $edition];
        });

        $importedSurahs = 0;
        $importedAyahs = 0;
        $importedTexts = 0;

        foreach ($surahsToImport as $surahNumber) {
            $arabicPayload = $this->fetchArabicSurah($surahNumber);
            $translationPayloads = $localesByEdition->map(
                fn (QuranEdition $edition, string $locale) => $this->fetchTranslationSurah($surahNumber, $locale)
            );
            $transliterationPayload = $transliterationEdition
                ? $this->fetchTransliterationSurah($surahNumber, $transliterationEdition->identifier)
                : null;

            $imported = DB::transaction(function () use (
                $surahNumber,
                $arabicPayload,
                $translationPayloads,
                $transliterationPayload,
                $arabicEdition,
                $transliterationEdition,
                $localesByEdition
            ) {
                $surah = QuranSurah::query()->updateOrCreate(
                    ['number' => $surahNumber],
                    [
                        'arabic_name' => (string) $arabicPayload['name'],
                        'transliterated_name' => (string) $arabicPayload['englishName'],
                        'translated_name' => (string) $arabicPayload['englishNameTranslation'],
                        'revelation_type' => (string) $arabicPayload['revelationType'],
                        'ayah_count' => (int) $arabicPayload['numberOfAyahs'],
                    ]
                );

                $ayahRows = collect($arabicPayload['ayahs'] ?? []);
                $textsCreated = 0;

                foreach ($ayahRows as $ayahRow) {
                    $ayah = QuranAyah::query()->updateOrCreate(
                        ['quran_number' => (int) $ayahRow['number']],
                        [
                            'surah_id' => $surah->id,
                            'number_in_surah' => (int) $ayahRow['numberInSurah'],
                            'juz' => (int) $ayahRow['juz'],
                            'manzil' => isset($ayahRow['manzil']) ? (int) $ayahRow['manzil'] : null,
                            'page' => (int) $ayahRow['page'],
                            'ruku' => isset($ayahRow['ruku']) ? (int) $ayahRow['ruku'] : null,
                            'hizb_quarter' => isset($ayahRow['hizbQuarter']) ? (int) $ayahRow['hizbQuarter'] : null,
                            'sajdah_type' => $this->normalizeSajdahType($ayahRow['sajda'] ?? null),
                        ]
                    );

                    QuranAyahText::query()->updateOrCreate(
                        [
                            'ayah_id' => $ayah->id,
                            'edition_id' => $arabicEdition->id,
                        ],
                        [
                            'text' => (string) $ayahRow['text'],
                            'footnotes' => null,
                            'source_reference' => sprintf('surah:%d:ayah:%d', $surahNumber, (int) $ayahRow['numberInSurah']),
                            'verification_status' => 'verified',
                            'text_hash' => hash('sha256', (string) $ayahRow['text']),
                        ]
                    );
                    $textsCreated++;

                    if ($transliterationEdition && is_array($transliterationPayload)) {
                        $transliterationAyah = collect($transliterationPayload['ayahs'] ?? [])
                            ->firstWhere('numberInSurah', (int) $ayahRow['numberInSurah']);

                        if (is_array($transliterationAyah) && filled($transliterationAyah['text'] ?? null)) {
                            QuranAyahText::query()->updateOrCreate(
                                [
                                    'ayah_id' => $ayah->id,
                                    'edition_id' => $transliterationEdition->id,
                                ],
                                [
                                    'text' => (string) $transliterationAyah['text'],
                                    'footnotes' => null,
                                    'source_reference' => sprintf('surah:%d:ayah:%d', $surahNumber, (int) $ayahRow['numberInSurah']),
                                    'verification_status' => 'verified',
                                    'text_hash' => hash('sha256', (string) $transliterationAyah['text']),
                                ]
                            );
                            $textsCreated++;
                        }
                    }

                    foreach ($translationPayloads as $locale => $translationPayload) {
                        $translationAyah = collect($translationPayload['ayahs'] ?? [])
                            ->firstWhere('numberInSurah', (int) $ayahRow['numberInSurah']);

                        if (! is_array($translationAyah) || blank($translationAyah['text'] ?? null)) {
                            continue;
                        }

                        /** @var QuranEdition $edition */
                        $edition = $localesByEdition->get($locale);

                        QuranAyahText::query()->updateOrCreate(
                            [
                                'ayah_id' => $ayah->id,
                                'edition_id' => $edition->id,
                            ],
                            [
                                'text' => (string) $translationAyah['text'],
                                'footnotes' => $this->normalizeFootnotes($translationAyah['footnotes'] ?? null),
                                'source_reference' => sprintf('%s:%d:%d', $edition->identifier, $surahNumber, (int) $ayahRow['numberInSurah']),
                                'verification_status' => 'verified',
                                'text_hash' => hash('sha256', (string) $translationAyah['text']),
                            ]
                        );
                        $textsCreated++;
                    }
                }

                return [
                    'ayah_count' => $ayahRows->count(),
                    'text_count' => $textsCreated,
                ];
            });

            $importedSurahs++;
            $importedAyahs += $imported['ayah_count'];
            $importedTexts += $imported['text_count'];
        }

        return [
            'surahs' => $importedSurahs,
            'ayahs' => $importedAyahs,
            'texts' => $importedTexts,
            'locales' => $localesByEdition->keys()->values()->all(),
            'with_transliteration' => $withTransliteration,
        ];
    }

    private function fetchArabicSurah(int $surahNumber): array
    {
        try {
            return $this->alquranClient()
                ->get("/surah/{$surahNumber}")
                ->throw()
                ->json('data');
        } catch (RequestException $exception) {
            throw new InvalidArgumentException(
                'Unable to fetch Arabic Quran surah from upstream source. Upstream status: '
                . ($exception->response?->status() ?? 'unknown')
            );
        }
    }

    private function fetchTransliterationSurah(int $surahNumber, string $editionIdentifier): ?array
    {
        try {
            return $this->alquranClient()
                ->get("/surah/{$surahNumber}/{$editionIdentifier}")
                ->throw()
                ->json('data');
        } catch (RequestException $exception) {
            throw new InvalidArgumentException(
                'Unable to fetch Quran transliteration from upstream source. Upstream status: '
                . ($exception->response?->status() ?? 'unknown')
            );
        }
    }

    private function fetchTranslationSurah(int $surahNumber, string $locale): array
    {
        $provider = config("quran.locales.{$locale}.provider", 'alquran_cloud');

        return match ($provider) {
            'quranenc' => $this->fetchQuranEncTranslationSurah($surahNumber, $locale),
            default => $this->fetchAlQuranCloudTranslationSurah($surahNumber, $locale),
        };
    }

    private function fetchAlQuranCloudTranslationSurah(int $surahNumber, string $locale): array
    {
        $translationEdition = config("quran.locales.{$locale}.translation_edition");

        if (! is_string($translationEdition) || $translationEdition === '') {
            throw new InvalidArgumentException("No Quran translation edition is configured for locale [{$locale}].");
        }

        try {
            return $this->alquranClient()
                ->get("/surah/{$surahNumber}/{$translationEdition}")
                ->throw()
                ->json('data');
        } catch (RequestException $exception) {
            throw new InvalidArgumentException(
                "Unable to fetch Quran translation edition [{$translationEdition}] from upstream source. Upstream status: "
                . ($exception->response?->status() ?? 'unknown')
            );
        }
    }

    private function fetchQuranEncTranslationSurah(int $surahNumber, string $locale): array
    {
        $translationKey = config("quran.locales.{$locale}.translation_key");

        if (! is_string($translationKey) || $translationKey === '') {
            throw new InvalidArgumentException("QuranEnc translation key could not be resolved for locale [{$locale}].");
        }

        try {
            $response = $this->quranEncClient()
                ->get("/translation/sura/{$translationKey}/{$surahNumber}")
                ->throw()
                ->json();
        } catch (RequestException $exception) {
            throw new InvalidArgumentException(
                "Unable to fetch QuranEnc translation for locale [{$locale}]. Upstream status: "
                . ($exception->response?->status() ?? 'unknown')
            );
        }

        $ayahs = match (true) {
            is_array($response) && array_is_list($response) => $response,
            is_array($response) && isset($response['result']) && is_array($response['result']) => $response['result'],
            is_array($response) && isset($response['data']) && is_array($response['data']) => $response['data'],
            default => null,
        };

        if (! is_array($ayahs) || count($ayahs) === 0) {
            throw new InvalidArgumentException("QuranEnc returned no ayahs for locale [{$locale}] and surah [{$surahNumber}].");
        }

        return [
            'ayahs' => collect($ayahs)->map(function (array $ayah) {
                return [
                    'numberInSurah' => (int) ($ayah['aya'] ?? 0),
                    'text' => $ayah['translation'] ?? null,
                    'footnotes' => $ayah['footnotes'] ?? null,
                ];
            })->all(),
        ];
    }

    private function alquranClient()
    {
        return Http::acceptJson()
            ->timeout((int) config('quran.providers.alquran_cloud.timeout', 10))
            ->baseUrl((string) config('quran.providers.alquran_cloud.base_url'));
    }

    private function quranEncClient()
    {
        return Http::acceptJson()
            ->timeout((int) config('quran.providers.quranenc.timeout', 10))
            ->baseUrl((string) config('quran.providers.quranenc.base_url'));
    }

    private function normalizeFootnotes(mixed $footnotes): ?string
    {
        if ($footnotes === null || $footnotes === '') {
            return null;
        }

        if (is_array($footnotes)) {
            return json_encode($footnotes, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: null;
        }

        return (string) $footnotes;
    }

    private function normalizeSajdahType(mixed $sajda): ?string
    {
        return match (true) {
            $sajda === true => 'recommended',
            is_array($sajda) && ($sajda['obligatory'] ?? false) === true => 'obligatory',
            is_array($sajda) && ($sajda['recommended'] ?? false) === true => 'recommended',
            default => null,
        };
    }
}
