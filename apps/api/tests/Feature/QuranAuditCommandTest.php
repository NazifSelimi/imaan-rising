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
use Tests\TestCase;

class QuranAuditCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_fails_when_quran_data_is_incomplete(): void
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
            'ayah_count' => 7,
        ]);

        QuranAyah::query()->create([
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

        $exitCode = Artisan::call('quran:audit');

        $this->assertSame(1, $exitCode);
        $this->assertStringContainsString('Expected 114 surahs', Artisan::output());
    }

    public function test_it_passes_when_minimum_expected_counts_are_present(): void
    {
        $this->seed([
            QuranSourceSeeder::class,
            QuranEditionSeeder::class,
        ]);

        $arabicEdition = QuranEdition::query()->where('identifier', 'ar.quran')->firstOrFail();

        for ($surahNumber = 1; $surahNumber <= 114; $surahNumber++) {
            $ayahCount = $surahNumber === 1 ? 6123 : 1;

            $surah = QuranSurah::query()->create([
                'number' => $surahNumber,
                'arabic_name' => "Surah {$surahNumber}",
                'transliterated_name' => "Surah {$surahNumber}",
                'translated_name' => "Surah {$surahNumber}",
                'revelation_type' => 'Meccan',
                'ayah_count' => $ayahCount,
            ]);

            for ($ayahNumber = 1; $ayahNumber <= $ayahCount; $ayahNumber++) {
                $quranNumber = $surahNumber === 1 ? $ayahNumber : 6123 + $surahNumber - 1;

                $ayah = QuranAyah::query()->create([
                    'surah_id' => $surah->id,
                    'quran_number' => $quranNumber,
                    'number_in_surah' => $ayahNumber,
                    'juz' => 1,
                    'manzil' => 1,
                    'page' => 1,
                    'ruku' => 1,
                    'hizb_quarter' => 1,
                    'sajdah_type' => null,
                ]);

                QuranAyahText::query()->create([
                    'ayah_id' => $ayah->id,
                    'edition_id' => $arabicEdition->id,
                    'text' => "Text {$quranNumber}",
                    'verification_status' => 'verified',
                    'text_hash' => hash('sha256', "Text {$quranNumber}"),
                ]);
            }
        }

        foreach (QuranEdition::query()->where('identifier', '!=', 'ar.quran')->get() as $edition) {
            foreach (QuranAyah::query()->cursor() as $ayah) {
                QuranAyahText::query()->create([
                    'ayah_id' => $ayah->id,
                    'edition_id' => $edition->id,
                    'text' => "{$edition->identifier}:{$ayah->quran_number}",
                    'verification_status' => 'verified',
                    'text_hash' => hash('sha256', "{$edition->identifier}:{$ayah->quran_number}"),
                ]);
            }
        }

        $exitCode = Artisan::call('quran:audit');

        $this->assertSame(0, $exitCode);
        $this->assertStringContainsString('Quran audit passed', Artisan::output());
    }
}
