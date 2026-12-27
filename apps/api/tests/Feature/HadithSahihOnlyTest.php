<?php

namespace Tests\Feature;

use App\Models\HadithCollection;
use App\Models\HadithEntry;
use App\Models\HadithLanguageDataset;
use App\Models\HadithLanguageEntry;
use App\Models\HadithTranslation;
use Database\Seeders\HadithCollectionSeeder;
use Database\Seeders\HadithLanguageDatasetSeeder;
use Database\Seeders\HadithSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HadithSahihOnlyTest extends TestCase
{
    use RefreshDatabase;

    private const SAHIH = [
        '[Ky hadith është sahih]', '[صحيح]', '[Absolut verlässlich (Sahih)]', '[Vjerodostojan]',
        '[Muttefekun alejh]', '[Hadis bilježi imam Muslim]', '[صحيح بمجموع طرقه]',
    ];

    private const OTHER = [
        '[Hadith hasen]', '[حسن]', '[حسن صحيح]', '[Verlässlich (Hasan)]', '[Hadis bilježi Tirmizi]', '[إسناده حسن]',
        '[Senedi i këtij hadithi është sahih (i shëndoshë)]', '[Hadis bilježi imam Buhari bez spominjanja lanca]',
        '[Sličan hadis bilježi i imam Buhari]', '',
    ];

    public function test_only_sahih_entries_ever_leave_the_api(): void
    {
        $this->seed([HadithSourceSeeder::class, HadithCollectionSeeder::class, HadithLanguageDatasetSeeder::class]);
        $dataset = HadithLanguageDataset::query()->where('locale', 'bs')
            ->where('collection_id', HadithCollection::query()->where('slug', 'encyclopedia')->value('id'))->firstOrFail();

        $rejected = null;
        foreach ([...self::SAHIH, ...self::OTHER] as $i => $grade) {
            $entry = HadithLanguageEntry::query()->create([
                'dataset_id' => $dataset->id, 'source_reference' => "hadeethenc:bs:{$i}", 'hadith_number' => $i + 1,
                'arabic_text' => 'نص', 'text' => "tekst {$i}", 'grade' => $grade, 'verification_status' => 'verified',
            ]);
            $rejected = $entry;
        }

        $expected = array_map(fn ($i) => "tekst {$i}", array_keys(self::SAHIH));
        $list = $this->getJson('/api/hadith/encyclopedia/book/1?locale=bs')->assertOk();
        $this->assertSame($expected, $list->json('data.*.text'));
        $this->assertSame(['Sahih'], array_values(array_unique($list->json('data.*.grade'))));

        $this->getJson('/api/hadith/collections?locale=bs')->assertJsonPath('data.0.hadith_count', count(self::SAHIH));
        $this->assertCount(count(self::SAHIH), $this->getJson('/api/hadith/search?q=tekst&collection=encyclopedia&locale=bs')->json('data'));
        $this->assertCount(0, $this->getJson('/api/hadith/search?q=%25&collection=encyclopedia&locale=bs')->json('data'));
        $this->assertCount(count(self::SAHIH), $this->getJson('/api/hadith/search?q=tekst&locale=bs')->assertOk()->json('data'));
        $this->getJson('/api/hadith/search?q=tekst&locale=en')->assertOk();
        $this->getJson("/api/hadith/curated/{$rejected->id}?locale=bs")->assertNotFound();
        for ($day = 1; $day <= 28; $day++) {
            $this->assertContains($this->getJson("/api/hadith/daily?locale=bs&date=2026-02-{$day}")->json('data.text'), $expected);
        }

        $page = $this->getJson('/api/hadith/encyclopedia/book/1?locale=bs&limit=2&offset=2');
        $this->assertSame(['tekst 2', 'tekst 3'], $page->json('data.*.text'));
    }

    public function test_daily_and_random_never_show_a_mere_cross_reference(): void
    {
        $this->seed([HadithSourceSeeder::class, HadithCollectionSeeder::class, HadithLanguageDatasetSeeder::class]);
        $collection = HadithCollection::query()->where('slug', 'muslim')->firstOrFail();
        $long = str_repeat('words of a narration ', 10);
        foreach (['قَالَ رَسُولُ اللَّهِ', 'بِهَذَا الإِسْنَادِ', 'وَسَاقَ الْحَدِيثَ بِمِثْلِ حَدِيثِهِ'] as $i => $arabic) {
            $entry = HadithEntry::query()->create([
                'collection_id' => $collection->id, 'canonical_key' => "muslim:1:{$i}", 'source_reference' => "muslim:{$i}",
                'book_number' => 1, 'hadith_number' => $i + 1, 'arabic_text' => $arabic, 'grade' => 'Sahih',
                'verification_status' => 'verified', 'arabic_hash' => str_repeat((string) $i, 64),
            ]);
            HadithTranslation::query()->create([
                'hadith_entry_id' => $entry->id, 'locale' => 'en', 'text' => "{$i} {$long}", 'mapping_status' => 'verified',
            ]);
        }

        for ($day = 1; $day <= 6; $day++) {
            $this->assertStringStartsWith('0 ', $this->getJson("/api/hadith/daily?locale=en&collection=muslim&date=2026-01-0{$day}")->assertOk()->json('data.text'));
            $this->assertStringStartsWith('0 ', $this->getJson('/api/hadith/random?locale=en&collection=muslim')->assertOk()->json('data.text'));
        }
        $this->assertCount(3, $this->getJson('/api/hadith/muslim/book/1?locale=en')->json('data'));
    }
}
