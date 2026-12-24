<?php

namespace Tests\Feature;

use App\Models\QuranAyah;
use App\Models\QuranAyahText;
use App\Models\QuranEdition;
use App\Models\QuranSurah;
use Database\Seeders\QuranEditionSeeder;
use Database\Seeders\QuranSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class QuranApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_configured_quran_translations(): void
    {
        $response = $this->getJson('/api/quran/translations');

        $response->assertOk()
            ->assertJsonPath('data.0.locale', 'en');

        $this->assertTrue(
            collect($response->json('data'))->contains(
                fn (array $translation) => $translation['locale'] === 'mk'
                    && $translation['effective_locale'] === 'mk'
                    && $translation['used_fallback'] === false
            )
        );
    }

    public function test_it_returns_a_surah_and_exposes_macedonian_source_metadata(): void
    {
        Http::fake([
            'https://api.alquran.cloud/v1/surah/1' => Http::response([
                'data' => [
                    'number' => 1,
                    'name' => 'الفاتحة',
                    'englishName' => 'Al-Faatiha',
                    'englishNameTranslation' => 'The Opening',
                    'revelationType' => 'Meccan',
                    'numberOfAyahs' => 7,
                    'ayahs' => [[
                        'number' => 1,
                        'numberInSurah' => 1,
                        'juz' => 1,
                        'page' => 1,
                        'hizbQuarter' => 1,
                        'text' => 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
                    ]],
                ],
            ]),
            'https://quranenc.com/api/v1/translations/list/mk?localization=en' => Http::response([
                [
                    'key' => 'macedonian_group',
                    'version' => '1.0.1',
                    'title' => 'Macedonian translation - a group of Macedonian scholars',
                ],
            ]),
            'https://quranenc.com/api/v1/translation/sura/macedonian_group/1' => Http::response([
                [
                    'sura' => 1,
                    'aya' => 1,
                    'translation' => 'Во името на Аллах, Семилосниот, Милостивиот.',
                    'footnotes' => [],
                ],
            ]),
            'https://api.alquran.cloud/v1/surah/1/en.transliteration' => Http::response([
                'data' => [
                    'ayahs' => [[
                        'numberInSurah' => 1,
                        'text' => 'Bismi Allahi alrrahmani alrraheemi',
                    ]],
                ],
            ]),
        ]);

        $response = $this->getJson('/api/quran/surahs/1?locale=mk');

        $response->assertOk()
            ->assertJsonPath('meta.requested_locale', 'mk')
            ->assertJsonPath('meta.effective_locale', 'mk')
            ->assertJsonPath('meta.used_fallback', false)
            ->assertJsonPath('meta.source', 'QuranEnc')
            ->assertJsonPath('meta.version', '1.0.1')
            ->assertJsonPath('data.ayahs.0.translation', 'Во името на Аллах, Семилосниот, Милостивиот.');
    }

    public function test_it_rejects_mismatched_ayah_mappings_from_upstream(): void
    {
        Http::fake([
            'https://api.alquran.cloud/v1/surah/1' => Http::response([
                'data' => [
                    'number' => 1,
                    'name' => 'الفاتحة',
                    'englishName' => 'Al-Faatiha',
                    'englishNameTranslation' => 'The Opening',
                    'revelationType' => 'Meccan',
                    'numberOfAyahs' => 7,
                    'ayahs' => [[
                        'number' => 1,
                        'numberInSurah' => 1,
                        'juz' => 1,
                        'page' => 1,
                        'hizbQuarter' => 1,
                        'text' => 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
                    ]],
                ],
            ]),
            'https://api.alquran.cloud/v1/surah/1/en.sahih' => Http::response([
                'data' => [
                    'ayahs' => [[
                        'numberInSurah' => 2,
                        'text' => 'Incorrectly shifted translation.',
                    ]],
                ],
            ]),
            'https://api.alquran.cloud/v1/surah/1/en.transliteration' => Http::response([
                'data' => [
                    'ayahs' => [[
                        'numberInSurah' => 1,
                        'text' => 'Bismi Allahi alrrahmani alrraheemi',
                    ]],
                ],
            ]),
        ]);

        $response = $this->getJson('/api/quran/surahs/1?locale=en');

        $response->assertStatus(502)
            ->assertJsonPath('message', 'Quran upstream mapping mismatch: Translation edition [en.sahih] is missing ayahs: 1.');
    }

    public function test_it_serves_quran_from_database_when_imported_data_exists(): void
    {
        $this->seed([
            QuranSourceSeeder::class,
            QuranEditionSeeder::class,
        ]);

        $surah = QuranSurah::query()->create([
            'number' => 1,
            'arabic_name' => 'الفاتحة',
            'transliterated_name' => 'Al-Faatiha',
            'translated_name' => 'The Opening',
            'revelation_type' => 'Meccan',
            'ayah_count' => 1,
        ]);

        $ayah = QuranAyah::query()->create([
            'surah_id' => $surah->id,
            'quran_number' => 1,
            'number_in_surah' => 1,
            'juz' => 1,
            'manzil' => 1,
            'page' => 1,
            'ruku' => 1,
            'hizb_quarter' => 1,
            'sajdah_type' => null,
        ]);

        $arabicEdition = QuranEdition::query()->where('identifier', 'ar.quran')->firstOrFail();
        $englishEdition = QuranEdition::query()->where('identifier', 'en.sahih')->firstOrFail();
        $transliterationEdition = QuranEdition::query()->where('identifier', 'en.transliteration')->firstOrFail();

        QuranAyahText::query()->create([
            'ayah_id' => $ayah->id,
            'edition_id' => $arabicEdition->id,
            'text' => 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
            'verification_status' => 'verified',
            'text_hash' => hash('sha256', 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'),
        ]);

        QuranAyahText::query()->create([
            'ayah_id' => $ayah->id,
            'edition_id' => $englishEdition->id,
            'text' => 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
            'verification_status' => 'verified',
            'text_hash' => hash('sha256', 'In the name of Allah, the Entirely Merciful, the Especially Merciful.'),
        ]);

        QuranAyahText::query()->create([
            'ayah_id' => $ayah->id,
            'edition_id' => $transliterationEdition->id,
            'text' => 'Bismi Allahi alrrahmani alrraheemi',
            'verification_status' => 'verified',
            'text_hash' => hash('sha256', 'Bismi Allahi alrrahmani alrraheemi'),
        ]);

        Http::preventStrayRequests();

        $response = $this->getJson('/api/quran/surahs/1?locale=en');

        $response->assertOk()
            ->assertJsonPath('data.ayahs.0.translation', 'In the name of Allah, the Entirely Merciful, the Especially Merciful.')
            ->assertJsonPath('meta.translation_edition', 'en.sahih')
            ->assertJsonPath('meta.source', 'AlQuran.Cloud');
    }
}
