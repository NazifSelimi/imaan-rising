<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuranSurah extends Model
{
    use HasFactory;

    protected $fillable = [
        'number',
        'arabic_name',
        'transliterated_name',
        'translated_name',
        'revelation_type',
        'ayah_count',
    ];

    public function ayahs(): HasMany
    {
        return $this->hasMany(QuranAyah::class, 'surah_id')->orderBy('number_in_surah');
    }
}
