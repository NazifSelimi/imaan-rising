<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HadithLanguageDataset;
use Illuminate\Http\JsonResponse;

class HadithDatasetController extends Controller
{
    public function index(): JsonResponse
    {
        $datasets = HadithLanguageDataset::query()
            ->with(['collection:id,slug,name,arabic_name', 'source:id,slug,name'])
            ->withCount('entries')
            ->orderBy('locale')
            ->orderBy('slug')
            ->get()
            ->map(fn (HadithLanguageDataset $dataset) => [
                'slug' => $dataset->slug,
                'locale' => $dataset->locale,
                'display_name' => $dataset->display_name,
                'collection' => [
                    'slug' => $dataset->collection->slug,
                    'name' => $dataset->collection->name,
                    'arabic_name' => $dataset->collection->arabic_name,
                ],
                'source' => $dataset->source ? [
                    'slug' => $dataset->source->slug,
                    'name' => $dataset->source->name,
                ] : null,
                'source_dataset_key' => $dataset->source_dataset_key,
                'dataset_kind' => $dataset->dataset_kind,
                'mapping_strategy' => $dataset->mapping_strategy,
                'authenticity_level' => $dataset->authenticity_level,
                'status' => $dataset->status,
                'translator_name' => $dataset->translator_name,
                'version' => $dataset->version,
                'entry_count' => $dataset->entries_count,
                'notes' => $dataset->notes,
            ]);

        return response()->json([
            'data' => $datasets,
            'meta' => [
                'app_locales' => config('hadith.app_locales', []),
            ],
        ]);
    }
}
