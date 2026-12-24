<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HadithEntry extends Model
{
    use HasFactory;

    protected $fillable = [
        'collection_id',
        'source_id',
        'canonical_key',
        'source_reference',
        'book_number',
        'book_name',
        'chapter_number',
        'chapter_name',
        'hadith_number',
        'arabic_text',
        'grade',
        'grade_source',
        'verification_status',
        'verification_notes',
        'arabic_hash',
    ];

    public function collection(): BelongsTo
    {
        return $this->belongsTo(HadithCollection::class, 'collection_id');
    }

    public function source(): BelongsTo
    {
        return $this->belongsTo(HadithSource::class, 'source_id');
    }

    public function translations(): HasMany
    {
        return $this->hasMany(HadithTranslation::class, 'hadith_entry_id');
    }
}
