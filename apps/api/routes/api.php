<?php

use App\Http\Controllers\Api\HadithDatasetController;
use App\Http\Controllers\Api\HadithController;
use App\Http\Controllers\Api\PrayerTimesController;
use App\Http\Controllers\Api\QuranController;
use App\Http\Controllers\Api\SystemController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [SystemController::class, 'health']);
Route::get('/config', [SystemController::class, 'config']);
Route::get('/hadith/datasets', [HadithDatasetController::class, 'index']);
Route::get('/hadith/collections', [HadithController::class, 'collections']);
Route::get('/hadith/random', [HadithController::class, 'random']);
Route::get('/hadith/search', [HadithController::class, 'search']);
Route::get('/hadith/curated', [HadithController::class, 'curated']);
Route::get('/hadith/curated/{entryId}', [HadithController::class, 'showCurated']);
Route::get('/hadith/daily', [HadithController::class, 'daily']);
Route::get('/hadith/{collection}/books', [HadithController::class, 'books']);
Route::get('/hadith/{collection}/book/{bookNumber}', [HadithController::class, 'book']);
Route::get('/hadith/{collection}/{hadithNumber}', [HadithController::class, 'show']);
Route::get('/prayer-times', [PrayerTimesController::class, 'index']);
Route::get('/quran/translations', [QuranController::class, 'translations']);
Route::get('/quran/surahs/{surahNumber}', [QuranController::class, 'surah']);
Route::get('/quran/surahs/{surahNumber}/ayahs/{ayahNumber}', [QuranController::class, 'ayah']);
