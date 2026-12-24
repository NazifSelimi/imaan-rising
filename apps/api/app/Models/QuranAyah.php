<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuranAyah extends Model
{
    use HasFactory;

    protected $fillable = [
        'surah_id',
        'quran_number',
        'number_in_surah',
        'juz',
        'manzil',
        'page',
        'ruku',
        'hizb_quarter',
        'sajdah_type',
    ];

    public function surah(): BelongsTo
    {
        return $this->belongsTo(QuranSurah::class, 'surah_id');
    }

    public function texts(): HasMany
    {
        return $this->hasMany(QuranAyahText::class, 'ayah_id');
    }
}
