<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Quran\QuranService;
use App\Services\Quran\QuranUpstreamException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class QuranController extends Controller
{
    public function __construct(private readonly QuranService $quranService)
    {
    }

    public function translations(): JsonResponse
    {
        return response()->json([
            'data' => $this->quranService->translations(),
        ]);
    }

    public function surah(Request $request, int $surahNumber): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'size:2'],
            'with_transliteration' => ['nullable', 'boolean'],
        ]);

        try {
            return response()->json(
                $this->quranService->surah(
                    $surahNumber,
                    $validated['locale'] ?? config('quran.default_locale', 'en'),
                    (bool) ($validated['with_transliteration'] ?? true)
                )
            );
        } catch (QuranUpstreamException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 502);
        } catch (InvalidArgumentException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 422);
        }
    }

    public function ayah(Request $request, int $surahNumber, int $ayahNumber): JsonResponse
    {
        $validated = $request->validate([
            'locale' => ['nullable', 'string', 'size:2'],
            'with_transliteration' => ['nullable', 'boolean'],
        ]);

        try {
            return response()->json(
                $this->quranService->ayah(
                    $surahNumber,
                    $ayahNumber,
                    $validated['locale'] ?? config('quran.default_locale', 'en'),
                    (bool) ($validated['with_transliteration'] ?? true)
                )
            );
        } catch (QuranUpstreamException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 502);
        } catch (InvalidArgumentException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 422);
        }
    }
}
