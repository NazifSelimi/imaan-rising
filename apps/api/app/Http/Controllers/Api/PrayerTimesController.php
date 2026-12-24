<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class PrayerTimesController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'method' => ['nullable', 'integer', 'min:0', 'max:99'],
        ]);

        try {
            $response = Http::acceptJson()
                ->timeout(10)
                ->get('https://api.aladhan.com/v1/timings', [
                    'latitude' => $validated['latitude'],
                    'longitude' => $validated['longitude'],
                    'method' => $validated['method'] ?? 3,
                ])
                ->throw()
                ->json();
        } catch (RequestException $exception) {
            return response()->json([
                'message' => 'Unable to fetch prayer times from upstream provider.',
                'upstream_status' => $exception->response?->status(),
            ], 502);
        }

        return response()->json([
            'data' => $response['data'] ?? null,
            'meta' => [
                'provider' => 'Aladhan',
                'requested_method' => $validated['method'] ?? 3,
            ],
        ]);
    }
}
