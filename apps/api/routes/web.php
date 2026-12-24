<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => config('app.name'),
        'message' => 'Imaan Rising Laravel API',
        'docs' => [
            '/api/health',
            '/api/config',
            '/api/prayer-times?latitude=41.9981&longitude=21.4254&method=3',
        ],
    ]);
});
