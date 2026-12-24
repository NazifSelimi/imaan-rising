<?php

namespace Tests\Feature;

use App\Models\HadithTranslation;
use Database\Seeders\HadithCollectionSeeder;
use Database\Seeders\HadithSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class HadithTranslationImportCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_imports_configured_turkish_translation_records_as_needs_review(): void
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
            'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/tur-bukhari.json' => Http::response([
                'hadiths' => [[
                    'hadithnumber' => 1,
                    'text' => 'Ameller niyetlere göredir.',
                    'reference' => ['book' => 1, 'hadith' => '1'],
                    'chapter' => ['id' => 1, 'title' => 'Vahiy'],
                ]],
            ]),
        ]);

        Artisan::call('hadith:import-canonical', [
            'collection' => 'bukhari',
            '--limit' => 1,
        ]);

        $exitCode = Artisan::call('hadith:import-translations', [
            'collection' => 'bukhari',
            '--locales' => ['tr'],
            '--limit' => 1,
        ]);

        $this->assertSame(0, $exitCode);

        $translation = HadithTranslation::query()
            ->where('locale', 'tr')
            ->firstOrFail();

        $this->assertSame('needs_review', $translation->mapping_status);
        $this->assertSame('Ameller niyetlere göredir.', $translation->text);
        $this->assertNull($translation->verified_at);
    }
}
