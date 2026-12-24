<?php

namespace Tests\Feature;

use Database\Seeders\HadithCollectionSeeder;
use Database\Seeders\HadithLanguageDatasetSeeder;
use Database\Seeders\HadithSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HadithDatasetApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_seeded_hadith_language_datasets(): void
    {
        $this->seed([
            HadithSourceSeeder::class,
            HadithCollectionSeeder::class,
            HadithLanguageDatasetSeeder::class,
        ]);

        $response = $this->getJson('/api/hadith/datasets');

        $response->assertOk()
            ->assertJsonPath('meta.app_locales.0', 'en');

        $datasets = collect($response->json('data'));

        $this->assertTrue($datasets->contains(
            fn (array $dataset) => $dataset['slug'] === 'bukhari-en'
                && $dataset['status'] === 'ready'
                && $dataset['dataset_kind'] === 'canonical_base'
        ));

        $this->assertTrue($datasets->contains(
            fn (array $dataset) => $dataset['slug'] === 'muslim-tr'
                && $dataset['status'] === 'source_available'
                && $dataset['mapping_strategy'] === 'standalone_source_dataset'
        ));

        $this->assertTrue($datasets->contains(
            fn (array $dataset) => $dataset['slug'] === 'bukhari-mk'
                && $dataset['status'] === 'source_needed'
        ));

        $this->assertTrue($datasets->contains(
            fn (array $dataset) => $dataset['slug'] === 'encyclopedia-sq'
                && $dataset['status'] === 'source_available'
                && $dataset['source']['slug'] === 'hadeethenc'
        ));
    }
}
