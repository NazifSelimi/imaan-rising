<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HadithCollection extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name',
        'arabic_name',
        'authenticity_level',
        'primary_source_id',
    ];

    public function primarySource(): BelongsTo
    {
        return $this->belongsTo(HadithSource::class, 'primary_source_id');
    }

    public function entries(): HasMany
    {
        return $this->hasMany(HadithEntry::class, 'collection_id');
    }

    public function languageDatasets(): HasMany
    {
        return $this->hasMany(HadithLanguageDataset::class, 'collection_id');
    }
}
