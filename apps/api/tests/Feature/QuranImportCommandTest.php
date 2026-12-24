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

class QuranImportCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_imports_a_surah_with_arabic_transliteration_and_translation(): void
    {
        $this->seed([
            QuranSourceSeeder::class,
            QuranEditionSeeder::class,
        ]);

        Http::fake([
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
                        'manzil' => 1,
                        'page' => 1,
                        'ruku' => 1,
                        'hizbQuarter' => 1,
                        'sajda' => false,
                        'text' => 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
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
            'https://api.alquran.cloud/v1/surah/1/en.sahih' => Http::response([
                'data' => [
                    'ayahs' => [[
                        'numberInSurah' => 1,
                        'text' => 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
                    ]],
                ],
            ]),
        ]);

        $exitCode = Artisan::call('quran:import', [
            '--surahs' => [1],
            '--locales' => ['en'],
        ]);

        $this->assertSame(0, $exitCode);
        $this->assertDatabaseCount('quran_surahs', 1);
        $this->assertDatabaseCount('quran_ayahs', 1);
        $this->assertDatabaseCount('quran_ayah_texts', 3);

        $surah = QuranSurah::query()->firstOrFail();
        $ayah = QuranAyah::query()->firstOrFail();
        $englishEdition = QuranEdition::query()->where('identifier', 'en.sahih')->firstOrFail();

        $this->assertSame(1, $surah->number);
        $this->assertSame(1, $ayah->number_in_surah);
        $this->assertDatabaseHas('quran_ayah_texts', [
            'ayah_id' => $ayah->id,
            'edition_id' => $englishEdition->id,
            'verification_status' => 'verified',
        ]);
    }

    public function test_it_imports_quranenc_translation_with_footnotes_for_macedonian(): void
    {
        $this->seed([
            QuranSourceSeeder::class,
            QuranEditionSeeder::class,
        ]);

        Http::fake([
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
                        'manzil' => 1,
                        'page' => 1,
                        'ruku' => 1,
                        'hizbQuarter' => 1,
                        'sajda' => false,
                        'text' => 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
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
            'https://quranenc.com/api/v1/translation/sura/macedonian_group/1' => Http::response([
                [
                    'aya' => 1,
                    'translation' => 'Во името на Аллах, Семилосниот, Милостивиот.',
                    'footnotes' => ['Белешка 1'],
                ],
            ]),
        ]);

        $exitCode = Artisan::call('quran:import', [
            '--surahs' => [1],
            '--locales' => ['mk'],
        ]);

        $this->assertSame(0, $exitCode);

        $mkEdition = QuranEdition::query()->where('identifier', 'mk.quranenc')->firstOrFail();
        $mkText = QuranAyahText::query()->where('edition_id', $mkEdition->id)->firstOrFail();

        $this->assertSame('Во името на Аллах, Семилосниот, Милостивиот.', $mkText->text);
        $this->assertNotNull($mkText->footnotes);
    }
}
