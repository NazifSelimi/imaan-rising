<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HadithLanguageDataset extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'collection_id',
        'source_id',
        'locale',
        'source_dataset_key',
        'display_name',
        'dataset_kind',
        'mapping_strategy',
        'authenticity_level',
        'status',
        'translator_name',
        'version',
        'notes',
    ];

    public function collection(): BelongsTo
    {
        return $this->belongsTo(HadithCollection::class, 'collection_id');
    }

    public function source(): BelongsTo
    {
        return $this->belongsTo(HadithSource::class, 'source_id');
    }

    public function entries(): HasMany
    {
        return $this->hasMany(HadithLanguageEntry::class, 'dataset_id');
    }

    /** The only entries the app may show. */
    public function sahihEntries(): HasMany
    {
        return $this->entries()->sahih();
    }
}
