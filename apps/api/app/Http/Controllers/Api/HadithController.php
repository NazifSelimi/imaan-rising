<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HadithCollection;
use App\Models\HadithEntry;
use App\Models\HadithLanguageDataset;
use App\Models\HadithLanguageEntry;
use App\Models\HadithTranslation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class HadithController extends Controller
{
    public function collections(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
        ]);

        $locale = $validated['locale'] ?? 'en';

        $collections = collect();

        $canonicalCollections = HadithCollection::query()
            ->whereIn('slug', ['bukhari', 'muslim'])
            ->orderBy('slug')
            ->get();

        foreach ($canonicalCollections as $collection) {
            $count = $this->canonicalEntryCount($collection, $locale);

            if ($count === 0) {
                continue;
            }

            $collections->push([
                'slug' => $collection->slug,
                'name' => $collection->name,
                'arabic_name' => $collection->arabic_name,
                'author' => $this->canonicalAuthor($collection->slug),
                'description' => $this->canonicalDescription($collection->slug),
                'hadith_count' => $count,
                'authenticity_level' => $collection->authenticity_level,
                'dataset_kind' => 'canonical_collection',
                'dataset_locale' => $locale,
            ]);
        }

        $dataset = $this->resolveDataset($locale, false);
        if ($dataset) {
            $count = $dataset->entries()->count();

            if ($count > 0) {
                $collections->push([
                    'slug' => 'encyclopedia',
                    'name' => $dataset->display_name ?: 'Authentic Hadith Encyclopedia',
                    'arabic_name' => $dataset->collection->arabic_name,
                    'author' => $dataset->translator_name ?: ($dataset->source?->name ?? 'Curated multilingual sources'),
                    'description' => $dataset->notes ?: 'Curated authentic hadiths with explanations and benefits',
                    'hadith_count' => $count,
                    'authenticity_level' => $dataset->authenticity_level,
                    'dataset_kind' => 'curated_standalone',
                    'dataset_locale' => $dataset->locale,
                ]);
            }
        }

        return response()->json([
            'data' => $collections->values(),
        ]);
    }

    public function books(Request $request, string $collection): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
        ]);

        $locale = $validated['locale'] ?? 'en';

        if ($collection === 'encyclopedia') {
            $dataset = $this->resolveDataset($locale, false);

            if (! $dataset || $dataset->entries()->count() === 0) {
                return response()->json([
                    'data' => [],
                    'meta' => [
                        'collection' => 'encyclopedia',
                        'requested_locale' => $locale,
                    ],
                ]);
            }

            return response()->json([
                'data' => [[
                    'number' => 1,
                    'name' => $dataset->display_name ?: 'Curated Hadiths',
                    'englishName' => $dataset->display_name ?: 'Curated Hadiths',
                    'hadithCount' => $dataset->entries()->count(),
                ]],
                'meta' => array_merge($this->transformDatasetMeta($dataset), [
                    'collection' => 'encyclopedia',
                    'requested_locale' => $locale,
                ]),
            ]);
        }

        $collectionModel = $this->resolveCanonicalCollection($collection);

        if (! $this->canonicalLocaleAvailable($collectionModel, $locale)) {
            return response()->json([
                'data' => [],
                'meta' => [
                    'collection' => $collectionModel->slug,
                    'requested_locale' => $locale,
                ],
            ]);
        }

        $books = HadithEntry::query()
            ->where('collection_id', $collectionModel->id)
            ->whereHas('translations', fn ($query) => $query->where('locale', $locale))
            ->whereNotNull('book_number')
            ->selectRaw('book_number, MAX(book_name) as book_name, COUNT(*) as hadith_count')
            ->groupBy('book_number')
            ->orderBy('book_number')
            ->get()
            ->map(fn ($book) => [
                'number' => (int) $book->book_number,
                'name' => $book->book_name ?: "Book {$book->book_number}",
                'englishName' => $book->book_name ?: "Book {$book->book_number}",
                'hadithCount' => (int) $book->hadith_count,
            ]);

        return response()->json([
            'data' => $books,
            'meta' => [
                'collection' => $collectionModel->slug,
                'requested_locale' => $locale,
            ],
        ]);
    }

    public function book(Request $request, string $collection, int $bookNumber): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:500'],
        ]);

        $locale = $validated['locale'] ?? 'en';
        $limit = (int) ($validated['limit'] ?? 500);

        if ($collection === 'encyclopedia') {
            $dataset = $this->resolveDataset($locale, false);

            if (! $dataset || $dataset->entries()->count() === 0) {
                return response()->json([
                    'data' => [],
                    'meta' => [
                        'collection' => 'encyclopedia',
                        'requested_locale' => $locale,
                    ],
                ]);
            }

            $entries = $dataset->entries()
                ->orderBy('hadith_number')
                ->orderBy('id')
                ->limit($limit)
                ->get();

            return response()->json([
                'data' => $entries->map(fn (HadithLanguageEntry $entry) => $this->transformEntry($entry)),
                'meta' => array_merge($this->transformDatasetMeta($dataset), [
                    'collection' => 'encyclopedia',
                    'book_number' => $bookNumber,
                    'requested_locale' => $locale,
                ]),
            ]);
        }

        $collectionModel = $this->resolveCanonicalCollection($collection);

        if (! $this->canonicalLocaleAvailable($collectionModel, $locale)) {
            return response()->json([
                'data' => [],
                'meta' => [
                    'collection' => $collectionModel->slug,
                    'book_number' => $bookNumber,
                    'requested_locale' => $locale,
                ],
            ]);
        }

        $entries = HadithEntry::query()
            ->with(['collection:id,slug,name,arabic_name', 'translations'])
            ->where('collection_id', $collectionModel->id)
            ->where('book_number', $bookNumber)
            ->whereHas('translations', fn ($query) => $query->where('locale', $locale))
            ->orderBy('hadith_number')
            ->limit($limit)
            ->get();

        return response()->json([
            'data' => $entries->map(fn (HadithEntry $entry) => $this->transformCanonicalEntry($entry, $locale)),
            'meta' => [
                'collection' => $collectionModel->slug,
                'book_number' => $bookNumber,
                'requested_locale' => $locale,
            ],
        ]);
    }

    public function show(Request $request, string $collection, int $hadithNumber): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
        ]);

        $locale = $validated['locale'] ?? 'en';
        $collectionModel = $this->resolveCanonicalCollection($collection);

        $entry = HadithEntry::query()
            ->with(['collection:id,slug,name,arabic_name', 'translations'])
            ->where('collection_id', $collectionModel->id)
            ->where('hadith_number', $hadithNumber)
            ->whereHas('translations', fn ($query) => $query->where('locale', $locale))
            ->orderBy('id')
            ->firstOrFail();

        return response()->json([
            'data' => $this->transformCanonicalEntry($entry, $locale),
            'meta' => [
                'collection' => $collectionModel->slug,
                'requested_locale' => $locale,
            ],
        ]);
    }

    public function curated(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $locale = $validated['locale'] ?? 'en';
        $limit = (int) ($validated['limit'] ?? 20);

        $dataset = $this->resolveDataset($locale);

        $entries = $dataset->entries()
            ->orderBy('hadith_number')
            ->orderBy('id')
            ->limit($limit)
            ->get();

        return response()->json([
            'data' => $entries->map(fn (HadithLanguageEntry $entry) => $this->transformEntry($entry)),
            'meta' => $this->transformDatasetMeta($dataset),
        ]);
    }

    public function showCurated(Request $request, int $entryId): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
        ]);

        $locale = $validated['locale'] ?? 'en';
        $dataset = $this->resolveDataset($locale);

        $entry = $dataset->entries()
            ->whereKey($entryId)
            ->firstOrFail();

        return response()->json([
            'data' => $this->transformEntry($entry),
            'meta' => $this->transformDatasetMeta($dataset),
        ]);
    }

    public function daily(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
            'date' => ['nullable', 'date'],
            'collection' => ['nullable', 'string', 'in:bukhari,muslim,encyclopedia'],
        ]);

        $locale = $validated['locale'] ?? 'en';
        $date = isset($validated['date']) ? now()->parse($validated['date']) : now();
        $collection = $validated['collection'] ?? null;

        if ($collection === null || $collection === 'encyclopedia') {
            $dataset = $this->resolveDataset($locale, true);
            $count = $dataset?->entries()->count() ?? 0;

            if ($dataset && $count > 0) {
                $dayOfYear = (int) $date->format('z');
                $entry = $dataset->entries()
                    ->orderBy('hadith_number')
                    ->orderBy('id')
                    ->skip($dayOfYear % $count)
                    ->firstOrFail();

                return response()->json([
                    'data' => $this->transformEntry($entry),
                    'meta' => array_merge($this->transformDatasetMeta($dataset), [
                        'date' => $date->toDateString(),
                        'day_of_year' => $dayOfYear + 1,
                    ]),
                ]);
            }
        }

        $dayOfYear = (int) $date->format('z');
        $collections = $collection && $collection !== 'encyclopedia'
            ? [$collection]
            : ['bukhari', 'muslim'];
        $eligibleCollections = collect($collections)
            ->map(fn (string $slug) => $this->resolveCanonicalCollection($slug))
            ->filter(fn (HadithCollection $collectionModel) => $this->canonicalLocaleAvailable($collectionModel, $locale))
            ->values();

        abort_if($eligibleCollections->isEmpty(), 404, "No canonical Hadith entries are available for locale [{$locale}].");

        $collectionModel = $eligibleCollections[$dayOfYear % $eligibleCollections->count()];
        $count = $this->canonicalEntryCount($collectionModel, $locale);
        abort_if($count === 0, 404, "No canonical Hadith entries are available for collection [{$collectionModel->slug}] and locale [{$locale}].");

        $entry = HadithEntry::query()
            ->with(['collection:id,slug,name,arabic_name', 'translations'])
            ->where('collection_id', $collectionModel->id)
            ->whereHas('translations', fn ($query) => $query->where('locale', $locale))
            ->orderBy('hadith_number')
            ->skip($dayOfYear % $count)
            ->firstOrFail();

        return response()->json([
            'data' => $this->transformCanonicalEntry($entry, $locale),
            'meta' => [
                'collection' => $collectionModel->slug,
                'requested_locale' => $locale,
                'date' => $date->toDateString(),
                'day_of_year' => $dayOfYear + 1,
            ],
        ]);
    }

    public function random(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'max:8'],
            'collection' => ['nullable', 'string', 'in:bukhari,muslim,encyclopedia'],
        ]);

        $locale = $validated['locale'] ?? 'en';
        $collection = $validated['collection'] ?? null;

        if ($collection === null || $collection === 'encyclopedia') {
            $dataset = $this->resolveDataset($locale, true);
            $count = $dataset?->entries()->count() ?? 0;

            if ($dataset && $count > 0) {
                $entry = $dataset->entries()
                    ->inRandomOrder()
                    ->firstOrFail();

                return response()->json([
                    'data' => $this->transformEntry($entry),
                    'meta' => $this->transformDatasetMeta($dataset),
                ]);
            }
        }

        $collections = $collection && $collection !== 'encyclopedia'
            ? [$collection]
            : ['bukhari', 'muslim'];
        $eligibleCollections = collect($collections)
            ->map(fn (string $slug) => $this->resolveCanonicalCollection($slug))
            ->filter(fn (HadithCollection $collectionModel) => $this->canonicalLocaleAvailable($collectionModel, $locale))
            ->values();

        abort_if($eligibleCollections->isEmpty(), 404, "No canonical Hadith entries are available for locale [{$locale}].");

        $collectionModel = $eligibleCollections->random();

        $entry = HadithEntry::query()
            ->with(['collection:id,slug,name,arabic_name', 'translations'])
            ->where('collection_id', $collectionModel->id)
            ->whereHas('translations', fn ($query) => $query->where('locale', $locale))
            ->inRandomOrder()
            ->firstOrFail();

        return response()->json([
            'data' => $this->transformCanonicalEntry($entry, $locale),
            'meta' => [
                'collection' => $collectionModel->slug,
                'requested_locale' => $locale,
            ],
        ]);
    }

    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:1', 'max:200'],
            'locale' => ['nullable', 'string', 'max:8'],
            'collection' => ['nullable', 'string', 'in:bukhari,muslim,encyclopedia'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = trim($validated['q']);
        $locale = $validated['locale'] ?? 'en';
        $collection = $validated['collection'] ?? null;
        $limit = (int) ($validated['limit'] ?? 20);

        if ($collection === 'encyclopedia') {
            $dataset = $this->resolveDataset($locale, true);

            $entries = $dataset->entries()
                ->where(function ($builder) use ($query) {
                    $builder
                        ->where('text', 'like', "%{$query}%")
                        ->orWhere('title', 'like', "%{$query}%")
                        ->orWhere('explanation', 'like', "%{$query}%")
                        ->orWhere('benefits', 'like', "%{$query}%");
                })
                ->limit($limit)
                ->get();

            return response()->json([
                'data' => $entries->map(fn (HadithLanguageEntry $entry) => $this->transformEntry($entry)),
                'meta' => $this->transformDatasetMeta($dataset),
            ]);
        }

        $collectionIds = HadithCollection::query()
            ->when($collection, fn ($builder) => $builder->where('slug', $collection), fn ($builder) => $builder->whereIn('slug', ['bukhari', 'muslim']))
            ->pluck('id');

        $entries = HadithEntry::query()
            ->with(['collection:id,slug,name,arabic_name', 'translations'])
            ->whereIn('collection_id', $collectionIds)
            ->whereHas('translations', fn ($translations) => $translations->where('locale', $locale))
            ->where(function ($builder) use ($query, $locale) {
                $builder
                    ->where('arabic_text', 'like', "%{$query}%")
                    ->orWhereHas('translations', function ($translations) use ($query, $locale) {
                        $translations
                            ->where('locale', $locale)
                            ->where('text', 'like', "%{$query}%");
                    });
            })
            ->limit($limit)
            ->get();

        return response()->json([
            'data' => $entries->map(fn (HadithEntry $entry) => $this->transformCanonicalEntry($entry, $locale)),
            'meta' => [
                'requested_locale' => $locale,
                'collection' => $collection,
            ],
        ]);
    }

    private function resolveCanonicalCollection(string $collection): HadithCollection
    {
        return HadithCollection::query()
            ->where('slug', $collection)
            ->whereIn('slug', ['bukhari', 'muslim'])
            ->firstOrFail();
    }

    private function resolveDataset(string $locale, bool $allowEnglishFallback = true): ?HadithLanguageDataset
    {
        $dataset = HadithLanguageDataset::query()
            ->with(['collection:id,slug,name,arabic_name', 'source:id,slug,name'])
            ->whereHas('collection', fn ($query) => $query->where('slug', 'encyclopedia'))
            ->where('locale', $locale)
            ->whereIn('status', ['ready', 'source_available'])
            ->first();

        if ($dataset) {
            return $dataset;
        }

        if (! $allowEnglishFallback) {
            return null;
        }

        return HadithLanguageDataset::query()
            ->with(['collection:id,slug,name,arabic_name', 'source:id,slug,name'])
            ->whereHas('collection', fn ($query) => $query->where('slug', 'encyclopedia'))
            ->where('locale', 'en')
            ->whereIn('status', ['ready', 'source_available'])
            ->firstOrFail();
    }

    /**
     * @return array<string, mixed>
     */
    private function transformCanonicalEntry(HadithEntry $entry, string $locale): array
    {
        $translation = $this->selectTranslation($entry->translations, $locale);

        return [
            'id' => $entry->id,
            'collection' => $entry->collection->slug,
            'bookNumber' => $entry->book_number,
            'bookName' => $entry->book_name,
            'hadithNumber' => $entry->hadith_number,
            'arabic' => $entry->arabic_text,
            'text' => $translation?->text ?? '',
            'narrator' => null,
            'grade' => $entry->grade,
            'grade_source' => $entry->grade_source,
            'reference' => "{$entry->collection->name} {$entry->hadith_number}",
            'verification_status' => $translation?->mapping_status ?? 'verified',
            'used_fallback' => false,
            'dataset_locale' => $translation?->locale ?? $locale,
        ];
    }

    private function selectTranslation(Collection $translations, string $locale)
    {
        return $translations->firstWhere('locale', $locale);
    }

    private function canonicalLocaleAvailable(HadithCollection $collection, string $locale): bool
    {
        return HadithTranslation::query()
            ->where('locale', $locale)
            ->whereHas('hadithEntry', fn ($query) => $query->where('collection_id', $collection->id))
            ->exists();
    }

    private function canonicalEntryCount(HadithCollection $collection, string $locale): int
    {
        return HadithEntry::query()
            ->where('collection_id', $collection->id)
            ->whereHas('translations', fn ($query) => $query->where('locale', $locale))
            ->count();
    }

    private function canonicalAuthor(string $slug): string
    {
        return match ($slug) {
            'bukhari' => 'Imam Muhammad al-Bukhari',
            'muslim' => 'Imam Muslim ibn al-Hajjaj',
            default => 'Authentic Hadith Collection',
        };
    }

    private function canonicalDescription(string $slug): string
    {
        return match ($slug) {
            'bukhari' => 'The most authentic collection of Hadith',
            'muslim' => 'The second most authentic collection of Hadith',
            default => 'Authentic Hadith collection',
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function transformEntry(HadithLanguageEntry $entry): array
    {
        return [
            'id' => $entry->id,
            'dataset_id' => $entry->dataset_id,
            'collection' => 'encyclopedia',
            'bookNumber' => $entry->book_number,
            'bookName' => $entry->book_name,
            'hadithNumber' => $entry->hadith_number,
            'title' => $entry->title,
            'title_ar' => $entry->title_ar,
            'arabic' => $entry->arabic_text,
            'text' => $entry->text,
            'explanation' => $entry->explanation,
            'explanation_ar' => $entry->explanation_ar,
            'benefits' => $entry->benefits,
            'benefits_ar' => $entry->benefits_ar,
            'narrator' => $entry->narrator,
            'grade' => $entry->grade,
            'grade_source' => $entry->grade_source,
            'reference' => $entry->source_reference ?? ($entry->hadith_number ? "Hadith {$entry->hadith_number}" : 'Curated Hadith'),
            'external_link' => $entry->external_link,
            'verification_status' => $entry->verification_status,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function transformDatasetMeta(HadithLanguageDataset $dataset): array
    {
        return [
            'dataset' => [
                'slug' => $dataset->slug,
                'locale' => $dataset->locale,
                'display_name' => $dataset->display_name,
                'status' => $dataset->status,
                'dataset_kind' => $dataset->dataset_kind,
                'mapping_strategy' => $dataset->mapping_strategy,
                'authenticity_level' => $dataset->authenticity_level,
                'version' => $dataset->version,
                'notes' => $dataset->notes,
            ],
            'collection' => [
                'slug' => $dataset->collection->slug,
                'name' => $dataset->collection->name,
                'arabic_name' => $dataset->collection->arabic_name,
            ],
            'source' => $dataset->source ? [
                'slug' => $dataset->source->slug,
                'name' => $dataset->source->name,
            ] : null,
        ];
    }
}
