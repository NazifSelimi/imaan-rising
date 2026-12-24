<?php

namespace Tests\Feature;

use App\Models\HadithEntry;
use App\Models\HadithTranslation;
use Database\Seeders\HadithCollectionSeeder;
use Database\Seeders\HadithSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class HadithImportCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_imports_canonical_bukhari_records_with_english_translation(): void
    {
        $this->seed([
            HadithSourceSeeder::class,
            HadithCollectionSeeder::class,
        ]);

        Http::fake([
            'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-bukhari.json' => Http::response([
                'hadiths' => [[
                    'hadithnumber' => 1,
                    'text' => 'Actions are judged by intentions.',
                    'grades' => [['name' => 'Bukhari', 'grade' => 'Sahih']],
                    'reference' => ['book' => 1, 'hadith' => '1'],
                    'chapter' => ['id' => 1, 'title' => 'Revelation'],
                ]],
            ]),
            'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari.json' => Http::response([
                'hadiths' => [[
                    'hadithnumber' => 1,
                    'text' => 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
                    'arabic' => 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
                ]],
            ]),
        ]);

        $exitCode = Artisan::call('hadith:import-canonical', [
            'collection' => 'bukhari',
            '--limit' => 1,
        ]);

        $this->assertSame(0, $exitCode);
        $this->assertDatabaseCount('hadith_entries', 1);
        $this->assertDatabaseCount('hadith_translations', 1);

        $entry = HadithEntry::query()->firstOrFail();
        $translation = HadithTranslation::query()->firstOrFail();

        $this->assertSame('verified', $entry->verification_status);
        $this->assertSame('en', $translation->locale);
        $this->assertSame('verified', $translation->mapping_status);
        $this->assertSame(1, $entry->hadith_number);
    }
}
