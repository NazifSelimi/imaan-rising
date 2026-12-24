<?php

namespace Database\Seeders;

use App\Models\HadithSource;
use Illuminate\Database\Seeder;

class HadithSourceSeeder extends Seeder
{
    public function run(): void
    {
        foreach (config('hadith.sources', []) as $slug => $source) {
            HadithSource::query()->updateOrCreate(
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
