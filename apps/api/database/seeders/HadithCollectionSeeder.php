<?php

namespace Database\Seeders;

use App\Models\HadithCollection;
use App\Models\HadithSource;
use Illuminate\Database\Seeder;

class HadithCollectionSeeder extends Seeder
{
    public function run(): void
    {
        foreach (config('hadith.collections', []) as $slug => $collection) {
            $source = HadithSource::query()
                ->where('slug', $collection['primary_source'] ?? null)
                ->first();

            HadithCollection::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $collection['name'],
                    'arabic_name' => $collection['arabic_name'] ?? null,
                    'authenticity_level' => $collection['authenticity_level'] ?? 'sahih',
                    'primary_source_id' => $source?->id,
                ]
            );
        }
    }
}
