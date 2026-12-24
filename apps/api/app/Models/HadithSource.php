<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HadithSource extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name',
        'kind',
        'base_url',
        'license_url',
        'version',
        'notes',
    ];

    public function collections(): HasMany
    {
        return $this->hasMany(HadithCollection::class, 'primary_source_id');
    }

    public function entries(): HasMany
    {
        return $this->hasMany(HadithEntry::class, 'source_id');
    }

    public function translations(): HasMany
    {
        return $this->hasMany(HadithTranslation::class, 'source_id');
    }

    public function languageDatasets(): HasMany
    {
        return $this->hasMany(HadithLanguageDataset::class, 'source_id');
    }
}
