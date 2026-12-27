<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => config('app.name'),
        'message' => 'Imaan Rising Laravel API',
        'docs' => [
            '/api/health',
            '/api/config',
            '/api/hadith/daily?locale=en',
        ],
    ]);
});
