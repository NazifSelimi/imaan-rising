<?php

return [
    'sources' => [
        'alquran_cloud' => [
            'name' => 'AlQuran.Cloud',
            'kind' => 'api',
            'base_url' => env('QURAN_PROVIDER_URL', 'https://api.alquran.cloud/v1'),
            'license_url' => 'https://alquran.cloud/api',
            'version' => null,
            'notes' => 'Primary upstream for Arabic Quran text, transliteration, and supported translation editions.',
        ],
        'quranenc' => [
            'name' => 'QuranEnc',
            'kind' => 'api',
            'base_url' => env('QURANENC_PROVIDER_URL', 'https://quranenc.com/api/v1'),
            'license_url' => 'https://quranenc.com/en/home',
            'version' => null,
            'notes' => 'Used for reviewed translation editions where locale coverage is not available from the primary provider.',
        ],
    ],

    'providers' => [
        'alquran_cloud' => [
            'base_url' => env('QURAN_PROVIDER_URL', 'https://api.alquran.cloud/v1'),
            'timeout' => (int) env('QURAN_PROVIDER_TIMEOUT', 10),
        ],
        'quranenc' => [
            'base_url' => env('QURANENC_PROVIDER_URL', 'https://quranenc.com/api/v1'),
            'timeout' => (int) env('QURANENC_PROVIDER_TIMEOUT', 10),
            'localization' => env('QURANENC_PROVIDER_LOCALIZATION', 'en'),
        ],
    ],

    'base_editions' => [
        'arabic' => [
            'source' => 'alquran_cloud',
            'identifier' => 'ar.quran',
            'locale' => 'ar',
            'language_name' => 'Arabic',
            'text_type' => 'arabic',
            'name' => 'Arabic Quran Text',
            'status' => 'ready',
            'notes' => 'Canonical Arabic ayah text imported from the primary Quran source.',
        ],
        'transliteration' => [
            'source' => 'alquran_cloud',
            'identifier' => 'en.transliteration',
            'locale' => 'en',
            'language_name' => 'English',
            'text_type' => 'transliteration',
            'name' => 'English Transliteration',
            'status' => 'ready',
            'notes' => 'Latin transliteration layer stored separately from translation text.',
        ],
    ],

    'locales' => [
        'en' => [
            'label' => 'English',
            'provider' => 'alquran_cloud',
            'identifier' => 'en.sahih',
            'translation_edition' => 'en.sahih',
        ],
        'sq' => [
            'label' => 'Albanian',
            'provider' => 'alquran_cloud',
            'identifier' => 'sq.ahmeti',
            'translation_edition' => 'sq.ahmeti',
        ],
        'tr' => [
            'label' => 'Turkish',
            'provider' => 'alquran_cloud',
            'identifier' => 'tr.diyanet',
            'translation_edition' => 'tr.diyanet',
        ],
        'de' => [
            'label' => 'German',
            'provider' => 'alquran_cloud',
            'identifier' => 'de.bubenheim',
            'translation_edition' => 'de.bubenheim',
        ],
        'bs' => [
            'label' => 'Bosnian',
            'provider' => 'alquran_cloud',
            'identifier' => 'bs.korkut',
            'translation_edition' => 'bs.korkut',
        ],
        'mk' => [
            'label' => 'Macedonian',
            'provider' => 'quranenc',
            'identifier' => 'mk.quranenc',
            'language_iso_code' => 'mk',
            'translation_key' => 'macedonian_group',
            'version' => '1.0.1',
            'status' => 'ready',
            'notes' => 'Translation of the meanings served from QuranEnc Macedonian translation.',
        ],
    ],

    'transliteration_edition' => 'en.transliteration',
    'default_locale' => 'en',
];
