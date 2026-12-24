<?php

namespace Tests\Feature;

use App\Models\HadithCollection;
use App\Models\HadithEntry;
use App\Models\HadithLanguageDataset;
use App\Models\HadithLanguageEntry;
use App\Models\HadithSource;
use App\Models\HadithTranslation;
use Database\Seeders\HadithCollectionSeeder;
use Database\Seeders\HadithLanguageDatasetSeeder;
use Database\Seeders\HadithSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HadithCuratedApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_curated_hadiths_for_requested_locale(): void
    {
        $dataset = $this->seedCuratedDataset('sq');

        HadithLanguageEntry::query()->create([
            'dataset_id' => $dataset->id,
            'source_reference' => 'hadeethenc:sq:2753',
            'hadith_number' => 2753,
            'title' => 'Titulli',
            'arabic_text' => 'النص العربي',
            'text' => 'Teksti shqip',
            'grade' => '[Ky hadith është sahih]',
            'verification_status' => 'verified',
        ]);

        $response = $this->getJson('/api/hadith/curated?locale=sq');

        $response->assertOk()
            ->assertJsonPath('meta.dataset.locale', 'sq')
            ->assertJsonPath('data.0.text', 'Teksti shqip')
            ->assertJsonPath('data.0.collection', 'encyclopedia');
    }

    public function test_it_returns_daily_curated_hadith_and_falls_back_to_english_when_missing(): void
    {
        $englishDataset = $this->seedCuratedDataset('en');

        $entry = HadithLanguageEntry::query()->create([
            'dataset_id' => $englishDataset->id,
            'source_reference' => 'hadeethenc:en:1',
            'hadith_number' => 1,
            'title' => 'English title',
            'arabic_text' => 'النص العربي',
            'text' => 'English text',
            'grade' => 'Sahih',
            'verification_status' => 'verified',
        ]);

        $response = $this->getJson('/api/hadith/daily?locale=fr&date=2026-03-27');

        $response->assertOk()
            ->assertJsonPath('meta.dataset.locale', 'en')
            ->assertJsonPath('data.id', $entry->id)
            ->assertJsonPath('data.text', 'English text');
    }

    public function test_it_returns_single_curated_hadith_entry(): void
    {
        $dataset = $this->seedCuratedDataset('mk');

        $entry = HadithLanguageEntry::query()->create([
            'dataset_id' => $dataset->id,
            'source_reference' => 'hadeethenc:mk:10',
            'hadith_number' => 10,
            'title' => 'Македонски наслов',
            'arabic_text' => 'النص العربي',
            'text' => 'Македонски текст',
            'grade' => 'Сахих',
            'verification_status' => 'verified',
            'external_link' => 'https://hadeethenc.com/mk/browse/hadith/10',
        ]);

        $response = $this->getJson("/api/hadith/curated/{$entry->id}?locale=mk");

        $response->assertOk()
            ->assertJsonPath('meta.dataset.locale', 'mk')
            ->assertJsonPath('data.external_link', 'https://hadeethenc.com/mk/browse/hadith/10');
    }

    public function test_it_lists_books_and_book_hadiths_from_canonical_backend(): void
    {
        [$collection, $source] = $this->seedCanonicalModels('bukhari');

        $entry = HadithEntry::query()->create([
            'collection_id' => $collection->id,
            'source_id' => $source->id,
            'canonical_key' => 'bukhari:1:1:test',
            'source_reference' => 'bukhari:1',
            'book_number' => 1,
            'book_name' => 'Revelation',
            'hadith_number' => 1,
            'arabic_text' => 'النص العربي',
            'grade' => 'Sahih',
            'verification_status' => 'verified',
            'arabic_hash' => str_repeat('a', 64),
        ]);

        HadithTranslation::query()->create([
            'hadith_entry_id' => $entry->id,
            'source_id' => $source->id,
            'locale' => 'en',
            'text' => 'English hadith text',
            'mapping_status' => 'verified',
            'mapping_confidence' => 100,
            'verified_at' => now(),
        ]);

        $booksResponse = $this->getJson('/api/hadith/bukhari/books?locale=en');
        $booksResponse->assertOk()
            ->assertJsonPath('data.0.number', 1)
            ->assertJsonPath('data.0.hadithCount', 1);

        $hadithsResponse = $this->getJson('/api/hadith/bukhari/book/1?locale=en');
        $hadithsResponse->assertOk()
            ->assertJsonPath('data.0.collection', 'bukhari')
            ->assertJsonPath('data.0.text', 'English hadith text');
    }

    public function test_it_lists_only_language_available_collections(): void
    {
        [$canonicalCollection, $source] = $this->seedCanonicalModels('bukhari');
        $dataset = $this->seedCuratedDataset('sq');

        $entry = HadithEntry::query()->create([
            'collection_id' => $canonicalCollection->id,
            'source_id' => $source->id,
            'canonical_key' => 'bukhari:1:1:test',
            'source_reference' => 'bukhari:1',
            'book_number' => 1,
            'book_name' => 'Revelation',
            'hadith_number' => 1,
            'arabic_text' => 'النص العربي',
            'grade' => 'Sahih',
            'verification_status' => 'verified',
            'arabic_hash' => str_repeat('b', 64),
        ]);

        HadithTranslation::query()->create([
            'hadith_entry_id' => $entry->id,
            'source_id' => $source->id,
            'locale' => 'en',
            'text' => 'Canonical english text',
            'mapping_status' => 'verified',
            'mapping_confidence' => 100,
            'verified_at' => now(),
        ]);

        HadithLanguageEntry::query()->create([
            'dataset_id' => $dataset->id,
            'source_reference' => 'hadeethenc:sq:2753',
            'hadith_number' => 2753,
            'title' => 'Titulli',
            'arabic_text' => 'النص العربي',
            'text' => 'Teksti shqip',
            'grade' => 'Sahih',
            'verification_status' => 'verified',
        ]);

        $response = $this->getJson('/api/hadith/collections?locale=sq');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'encyclopedia')
            ->assertJsonPath('data.0.hadith_count', 1);

        $booksResponse = $this->getJson('/api/hadith/bukhari/books?locale=sq');
        $booksResponse->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_it_returns_backend_daily_for_exact_canonical_locale_only(): void
    {
        [$collection, $source] = $this->seedCanonicalModels('muslim');

        $entry = HadithEntry::query()->create([
            'collection_id' => $collection->id,
            'source_id' => $source->id,
            'canonical_key' => 'muslim:1:7:test',
            'source_reference' => 'muslim:7',
            'book_number' => 1,
            'book_name' => 'Faith',
            'hadith_number' => 7,
            'arabic_text' => 'النص العربي',
            'grade' => 'Sahih',
            'verification_status' => 'verified',
            'arabic_hash' => str_repeat('c', 64),
        ]);

        HadithTranslation::query()->create([
            'hadith_entry_id' => $entry->id,
            'source_id' => $source->id,
            'locale' => 'tr',
            'text' => 'Turkce hadis metni',
            'mapping_status' => 'verified',
            'mapping_confidence' => 100,
            'verified_at' => now(),
        ]);

        $response = $this->getJson('/api/hadith/daily?locale=tr&collection=muslim&date=2026-03-27');

        $response->assertOk()
            ->assertJsonPath('data.collection', 'muslim')
            ->assertJsonPath('data.text', 'Turkce hadis metni')
            ->assertJsonPath('data.used_fallback', false);
    }

    /**
     * @return array{0: HadithCollection, 1: HadithSource}
     */
    private function seedCanonicalModels(string $collectionSlug): array
    {
        $this->seed([
            HadithSourceSeeder::class,
            HadithCollectionSeeder::class,
        ]);

        return [
            HadithCollection::query()->where('slug', $collectionSlug)->firstOrFail(),
            HadithSource::query()->where('slug', 'fawazahmed_api')->firstOrFail(),
        ];
    }

    private function seedCuratedDataset(string $locale): HadithLanguageDataset
    {
        $this->seed([
            HadithSourceSeeder::class,
            HadithCollectionSeeder::class,
            HadithLanguageDatasetSeeder::class,
        ]);

        $dataset = HadithLanguageDataset::query()
            ->where('slug', "encyclopedia-{$locale}")
            ->firstOrFail();

        $dataset->update(['status' => 'ready']);

        return $dataset;
    }
}
