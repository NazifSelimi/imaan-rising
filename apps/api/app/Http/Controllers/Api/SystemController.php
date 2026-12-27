<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class SystemController extends Controller
{
    public function health(): JsonResponse
    {
        return response()->json([
            'ok' => true,
            'app' => config('app.name'),
            'environment' => app()->environment(),
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    public function config(): JsonResponse
    {
        return response()->json([
            'app' => config('app.name'),
            'environment' => app()->environment(),
            'frontend' => [
                'web_url' => config('app.frontend_web_url'),
                'mobile_scheme' => config('app.mobile_scheme'),
            ],
            'features' => [
                'quran' => true,
                'hadith' => true,
                'authentication' => false,
            ],
        ]);
    }
}
