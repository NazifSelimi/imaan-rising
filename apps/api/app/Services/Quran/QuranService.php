<?php

namespace App\Services\Quran;

use App\Models\QuranEdition;
use App\Models\QuranSurah;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;

class QuranService
{
    public function translations(): array
    {
        $locales = config('quran.locales', []);
        $defaultLocale = config('quran.default_locale', 'en');

        return collect($locales)
            ->map(function (array $localeConfig, string $locale) use ($defaultLocale) {
                $effectiveLocale = $this->effectiveLocaleFor($locale);

                return [
                    'locale' => $locale,
                    'label' => $localeConfig['label'] ?? strtoupper($locale),
                    'provider' => $localeConfig['provider'] ?? 'alquran_cloud',
                    'identifier' => $localeConfig['identifier'] ?? $localeConfig['translation_edition'] ?? $locale,
                    'translation_edition' => $localeConfig['translation_edition'] ?? null,
                    'fallback_locale' => $localeConfig['fallback_locale'] ?? null,
                    'effective_locale' => $effectiveLocale,
                    'used_fallback' => $locale !== $effectiveLocale,
                    'is_default' => $locale === $defaultLocale,
                    'status' => $localeConfig['status'] ?? ($locale === $effectiveLocale ? 'ready' : 'fallback'),
                    'notes' => $localeConfig['notes'] ?? null,
                ];
            })
            ->values()
            ->all();
    }

    public function surah(int $surahNumber, string $requestedLocale, bool $withTransliteration = true): array
    {
        $locale = $this->normalizeLocale($requestedLocale);
        $resolvedLocale = $this->effectiveLocaleFor($locale);

        $databasePayload = $this->surahFromDatabase($surahNumber, $locale, $resolvedLocale, $withTransliteration);
        if ($databasePayload !== null) {
            return $databasePayload;
        }

        return $this->surahFromUpstream($surahNumber, $locale, $withTransliteration);
    }

    public function surahFromUpstream(int $surahNumber, string $requestedLocale, bool $withTransliteration = true): array
    {
        $locale = $this->normalizeLocale($requestedLocale);
        $resolvedLocale = $this->effectiveLocaleFor($locale);
        $transliterationEdition = $withTransliteration ? config('quran.transliteration_edition') : null;

        try {
            $arabic = $this->request("/surah/{$surahNumber}")->throw()->json('data');
            $translationPayload = $this->fetchTranslationSurah($surahNumber, $resolvedLocale);
            $transliteration = $transliterationEdition
                ? $this->request("/surah/{$surahNumber}/{$transliterationEdition}")->throw()->json('data')
                : null;
        } catch (RequestException $exception) {
            throw QuranUpstreamException::requestFailed($exception->response?->status());
        }

        $translationEdition = $translationPayload['edition'];
        $translation = $translationPayload['data'];
        $providerMeta = $translationPayload['meta'] ?? [];
        $arabicAyahs = collect($arabic['ayahs'] ?? [])->keyBy('numberInSurah');
        $translationAyahs = collect($translation['ayahs'] ?? [])->keyBy('numberInSurah');
        $transliterationAyahs = collect($transliteration['ayahs'] ?? [])
            ->keyBy('numberInSurah');

        if ($arabicAyahs->isEmpty()) {
            throw QuranUpstreamException::mappingMismatch("Arabic surah {$surahNumber} returned no ayahs.");
        }

        if ($arabicAyahs->count() !== $translationAyahs->count()) {
            throw QuranUpstreamException::mappingMismatch(
                "Arabic surah {$surahNumber} returned {$arabicAyahs->count()} ayahs but translation edition [{$translationEdition}] returned {$translationAyahs->count()}."
            );
        }

        $missingTranslations = $arabicAyahs->keys()->diff($translationAyahs->keys());
        if ($missingTranslations->isNotEmpty()) {
            throw QuranUpstreamException::mappingMismatch(
                "Translation edition [{$translationEdition}] is missing ayahs: {$missingTranslations->implode(', ')}."
            );
        }

        if ($transliterationEdition) {
            $missingTransliterations = $arabicAyahs->keys()->diff($transliterationAyahs->keys());
            if ($missingTransliterations->isNotEmpty()) {
                throw QuranUpstreamException::mappingMismatch(
                    "Transliteration edition [{$transliterationEdition}] is missing ayahs: {$missingTransliterations->implode(', ')}."
                );
            }
        }

        return [
            'data' => [
                'surah' => [
                    'number' => $arabic['number'],
                    'name' => $arabic['name'],
                    'english_name' => $arabic['englishName'],
                    'english_name_translation' => $arabic['englishNameTranslation'],
                    'revelation_type' => $arabic['revelationType'],
                    'ayah_count' => $arabic['numberOfAyahs'],
                ],
                'ayahs' => $arabicAyahs->sortKeys()->values()->map(function (array $ayah) use ($translationAyahs, $transliterationAyahs) {
                    $translatedAyah = $translationAyahs->get($ayah['numberInSurah']);
                    $transliterationAyah = $transliterationAyahs->get($ayah['numberInSurah']);

                    return [
                        'number' => $ayah['number'],
                        'number_in_surah' => $ayah['numberInSurah'],
                        'juz' => $ayah['juz'],
                        'page' => $ayah['page'],
                        'hizb_quarter' => $ayah['hizbQuarter'],
                        'text' => $ayah['text'],
                        'translation' => $translatedAyah['text'] ?? null,
                        'transliteration' => $transliterationAyah['text'] ?? null,
                    ];
                })->values()->all(),
            ],
            'meta' => $this->meta($locale, $resolvedLocale, $translationEdition, $transliterationEdition, $providerMeta),
        ];
    }

    public function ayah(
        int $surahNumber,
        int $ayahNumber,
        string $requestedLocale,
        bool $withTransliteration = true
    ): array {
        $surahPayload = $this->surah($surahNumber, $requestedLocale, $withTransliteration);
        $ayah = collect($surahPayload['data']['ayahs'])->firstWhere('number_in_surah', $ayahNumber);

        if (! $ayah) {
            throw new InvalidArgumentException('Requested ayah could not be found for the given surah.');
        }

        return [
            'data' => [
                'surah' => $surahPayload['data']['surah'],
                'ayah' => $ayah,
            ],
            'meta' => $surahPayload['meta'],
        ];
    }

    private function request(string $path)
    {
        return Http::acceptJson()
            ->timeout((int) config('quran.providers.alquran_cloud.timeout', 10))
            ->baseUrl((string) config('quran.providers.alquran_cloud.base_url'))
            ->get($path);
    }

    private function surahFromDatabase(
        int $surahNumber,
        string $requestedLocale,
        string $effectiveLocale,
        bool $withTransliteration
    ): ?array {
        $translationIdentifier = (string) (
            config("quran.locales.{$effectiveLocale}.identifier")
            ?? config("quran.locales.{$effectiveLocale}.translation_edition")
            ?? $effectiveLocale
        );

        $arabicEdition = QuranEdition::query()->where('identifier', 'ar.quran')->with('source')->first();
        $translationEdition = QuranEdition::query()->where('identifier', $translationIdentifier)->with('source')->first();
        $transliterationEditionIdentifier = $withTransliteration ? (string) config('quran.transliteration_edition') : null;
        $transliterationEdition = $withTransliteration && $transliterationEditionIdentifier
            ? QuranEdition::query()->where('identifier', $transliterationEditionIdentifier)->with('source')->first()
            : null;

        if (! $arabicEdition || ! $translationEdition || ($withTransliteration && ! $transliterationEdition)) {
            return null;
        }

        $editionIds = array_filter([
            $arabicEdition->id,
            $translationEdition->id,
            $transliterationEdition?->id,
        ]);

        $surah = QuranSurah::query()
            ->where('number', $surahNumber)
            ->with([
                'ayahs' => fn ($query) => $query->orderBy('number_in_surah'),
                'ayahs.texts' => fn ($query) => $query->whereIn('edition_id', $editionIds),
            ])
            ->first();

        if (! $surah || $surah->ayahs->isEmpty()) {
            return null;
        }

        $ayahs = $surah->ayahs->map(function ($ayah) use ($arabicEdition, $translationEdition, $transliterationEdition, $withTransliteration) {
            $texts = $ayah->texts->keyBy('edition_id');
            $arabicText = $texts->get($arabicEdition->id);
            $translationText = $texts->get($translationEdition->id);
            $transliterationText = $transliterationEdition ? $texts->get($transliterationEdition->id) : null;

            if (! $arabicText || ! $translationText || ($withTransliteration && ! $transliterationText)) {
                return null;
            }

            return [
                'number' => $ayah->quran_number,
                'number_in_surah' => $ayah->number_in_surah,
                'juz' => $ayah->juz,
                'page' => $ayah->page,
                'hizb_quarter' => $ayah->hizb_quarter,
                'text' => $arabicText->text,
                'translation' => $translationText->text,
                'transliteration' => $transliterationText?->text,
            ];
        });

        if ($ayahs->contains(null)) {
            return null;
        }

        return [
            'data' => [
                'surah' => [
                    'number' => $surah->number,
                    'name' => $surah->arabic_name,
                    'english_name' => $surah->transliterated_name,
                    'english_name_translation' => $surah->translated_name,
                    'revelation_type' => $surah->revelation_type,
                    'ayah_count' => $surah->ayah_count,
                ],
                'ayahs' => $ayahs->values()->all(),
            ],
            'meta' => $this->meta(
                $requestedLocale,
                $effectiveLocale,
                $translationEdition->identifier,
                $transliterationEdition?->identifier,
                [
                    'source' => $translationEdition->source?->name,
                    'version' => $translationEdition->version,
                    'title' => $translationEdition->name,
                ]
            ),
        ];
    }

    private function normalizeLocale(string $requestedLocale): string
    {
        $locale = strtolower(trim($requestedLocale));

        if (! array_key_exists($locale, config('quran.locales', []))) {
            return (string) config('quran.default_locale', 'en');
        }

        return $locale;
    }

    private function effectiveLocaleFor(string $locale): string
    {
        $config = config("quran.locales.{$locale}", []);

        return ($config['translation_edition'] ?? $config['provider'] === 'quranenc')
            ? $locale
            : ($config['fallback_locale'] ?? config('quran.default_locale', 'en'));
    }

    private function translationEditionFor(string $locale): string
    {
        $edition = config("quran.locales.{$locale}.translation_edition");

        if (! is_string($edition) || $edition === '') {
            throw new InvalidArgumentException("No Quran translation edition is configured for locale [{$locale}].");
        }

        return $edition;
    }

    private function meta(
        string $requestedLocale,
        string $effectiveLocale,
        string $translationEdition,
        ?string $transliterationEdition,
        array $providerMeta = []
    ): array {
        return [
            'requested_locale' => $requestedLocale,
            'effective_locale' => $effectiveLocale,
            'used_fallback' => $requestedLocale !== $effectiveLocale,
            'provider' => config("quran.locales.{$requestedLocale}.provider", 'alquran_cloud'),
            'translation_edition' => $translationEdition,
            'transliteration_edition' => $transliterationEdition,
            'status' => config("quran.locales.{$requestedLocale}.status", 'ready'),
            'notes' => config("quran.locales.{$requestedLocale}.notes"),
            'source' => $providerMeta['source'] ?? null,
            'version' => $providerMeta['version'] ?? null,
            'title' => $providerMeta['title'] ?? null,
        ];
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
        $translationEdition = $this->translationEditionFor($locale);
        $translation = $this->request("/surah/{$surahNumber}/{$translationEdition}")->throw()->json('data');

        return [
            'edition' => $translationEdition,
            'data' => $translation,
            'meta' => [
                'source' => 'AlQuran.Cloud',
            ],
        ];
    }

    private function fetchQuranEncTranslationSurah(int $surahNumber, string $locale): array
    {
        $descriptor = $this->resolveQuranEncDescriptor($locale);
        $translationKey = config("quran.locales.{$locale}.translation_key") ?? $descriptor['key'] ?? null;

        if (! is_string($translationKey) || $translationKey === '') {
            throw new InvalidArgumentException("QuranEnc translation key could not be resolved for locale [{$locale}].");
        }

        $response = Http::acceptJson()
            ->timeout((int) config('quran.providers.quranenc.timeout', 10))
            ->baseUrl((string) config('quran.providers.quranenc.base_url'))
            ->get("/translation/sura/{$translationKey}/{$surahNumber}")
            ->throw()
            ->json();

        $ayahs = match (true) {
            is_array($response) && array_is_list($response) => $response,
            is_array($response) && isset($response['result']) && is_array($response['result']) => $response['result'],
            is_array($response) && isset($response['data']) && is_array($response['data']) => $response['data'],
            default => null,
        };

        if (! is_array($ayahs) || count($ayahs) === 0) {
            throw QuranUpstreamException::mappingMismatch(
                "QuranEnc returned no ayahs for locale [{$locale}] and surah [{$surahNumber}]."
            );
        }

        return [
            'edition' => config("quran.locales.{$locale}.identifier", "{$locale}.quranenc"),
            'data' => [
                'ayahs' => collect($ayahs)->map(function (array $ayah) {
                    return [
                        'numberInSurah' => (int) ($ayah['aya'] ?? 0),
                        'text' => $ayah['translation'] ?? null,
                        'footnotes' => $ayah['footnotes'] ?? null,
                    ];
                })->all(),
            ],
            'meta' => [
                'source' => 'QuranEnc',
                'version' => $descriptor['version'] ?? null,
                'title' => $descriptor['title'] ?? null,
            ],
        ];
    }

    private function resolveQuranEncDescriptor(string $locale): array
    {
        $configuredKey = config("quran.locales.{$locale}.translation_key");

        if (is_string($configuredKey) && $configuredKey !== '') {
            return [
                'key' => $configuredKey,
                'version' => config("quran.locales.{$locale}.version"),
                'title' => config("quran.locales.{$locale}.notes"),
            ];
        }

        $languageIsoCode = config("quran.locales.{$locale}.language_iso_code", $locale);
        $response = Http::acceptJson()
            ->timeout((int) config('quran.providers.quranenc.timeout', 10))
            ->baseUrl((string) config('quran.providers.quranenc.base_url'))
            ->get("/translations/list/{$languageIsoCode}", [
                'localization' => config('quran.providers.quranenc.localization', 'en'),
            ])
            ->throw()
            ->json();

        $translations = match (true) {
            is_array($response) && array_is_list($response) => $response,
            is_array($response) && isset($response['result']) && is_array($response['result']) => $response['result'],
            is_array($response) && isset($response['data']) && is_array($response['data']) => $response['data'],
            default => null,
        };

        if (! is_array($translations) || count($translations) === 0) {
            throw new InvalidArgumentException("No QuranEnc translations were returned for locale [{$locale}].");
        }

        return $translations[0];
    }
}
