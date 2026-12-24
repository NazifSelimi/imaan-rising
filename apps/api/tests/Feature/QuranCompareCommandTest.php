<?php

namespace Tests\Feature;

use App\Models\QuranAyah;
use App\Models\QuranAyahText;
use App\Models\QuranEdition;
use App\Models\QuranSurah;
use Database\Seeders\QuranEditionSeeder;
use Database\Seeders\QuranSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class QuranCompareCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_passes_when_backend_data_matches_upstream(): void
    {
        $this->seed([
            QuranSourceSeeder::class,
            QuranEditionSeeder::class,
        ]);

        $this->createStoredEnglishSurah();

        Http::fake($this->englishSurahFixtures(
            'In the name of Allah, the Entirely Merciful, the Especially Merciful.'
        ));

        $exitCode = Artisan::call('quran:compare-upstream', [
            '--surahs' => [1],
            '--locales' => ['en'],
        ]);

        $this->assertSame(0, $exitCode);
        $this->assertStringContainsString('PASS surah 1 locale en', Artisan::output());
    }

    public function test_it_fails_when_backend_translation_differs_from_upstream(): void
    {
        $this->seed([
            QuranSourceSeeder::class,
            QuranEditionSeeder::class,
        ]);

        $this->createStoredEnglishSurah('Different stored translation.');

        Http::fake($this->englishSurahFixtures(
            'In the name of Allah, the Entirely Merciful, the Especially Merciful.'
        ));

        $exitCode = Artisan::call('quran:compare-upstream', [
            '--surahs' => [1],
            '--locales' => ['en'],
        ]);

        $this->assertSame(1, $exitCode);
        $this->assertStringContainsString('FAIL surah 1 locale en', Artisan::output());
    }

    private function createStoredEnglishSurah(?string $translation = null): void
    {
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
            'text' => $translation ?? 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
            'verification_status' => 'verified',
            'text_hash' => hash('sha256', $translation ?? 'In the name of Allah, the Entirely Merciful, the Especially Merciful.'),
        ]);

        QuranAyahText::query()->create([
            'ayah_id' => $ayah->id,
            'edition_id' => $transliterationEdition->id,
            'text' => 'Bismi Allahi alrrahmani alrraheemi',
            'verification_status' => 'verified',
            'text_hash' => hash('sha256', 'Bismi Allahi alrrahmani alrraheemi'),
        ]);
    }

    private function englishSurahFixtures(string $translation): array
    {
        return [
            'https://api.alquran.cloud/v1/surah/1' => Http::response([
                'data' => [
                    'number' => 1,
                    'name' => 'الفاتحة',
                    'englishName' => 'Al-Faatiha',
                    'englishNameTranslation' => 'The Opening',
                    'revelationType' => 'Meccan',
                    'numberOfAyahs' => 1,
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
                        'numberInSurah' => 1,
                        'text' => $translation,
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
        ];
    }
}
