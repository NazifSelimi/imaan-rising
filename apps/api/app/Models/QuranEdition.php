<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuranEdition extends Model
{
    use HasFactory;

    protected $fillable = [
        'source_id',
        'identifier',
        'locale',
        'language_name',
        'text_type',
        'name',
        'translator_name',
        'version',
        'is_default',
        'status',
        'notes',
    ];

    protected $casts = [
        'is_default' => 'boolean',
    ];

    public function source(): BelongsTo
    {
        return $this->belongsTo(QuranSource::class, 'source_id');
    }

    public function ayahTexts(): HasMany
    {
        return $this->hasMany(QuranAyahText::class, 'edition_id');
    }
}
