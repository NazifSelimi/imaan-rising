<?php

namespace Database\Seeders;

use App\Models\QuranSource;
use Illuminate\Database\Seeder;

class QuranSourceSeeder extends Seeder
{
    public function run(): void
    {
        foreach (config('quran.sources', []) as $slug => $source) {
            QuranSource::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $source['name'],
                    'kind' => $source['kind'] ?? 'api',
                    'base_url' => $source['base_url'] ?? null,
                    'license_url' => $source['license_url'] ?? null,
                    'version' => $source['version'] ?? null,
                    'notes' => $source['notes'] ?? null,
                ]
            );
        }
    }
}
