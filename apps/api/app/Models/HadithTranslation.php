<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HadithTranslation extends Model
{
    use HasFactory;

    protected $fillable = [
        'hadith_entry_id',
        'source_id',
        'locale',
        'translator_name',
        'text',
        'source_reference',
        'mapping_status',
        'mapping_confidence',
        'mapping_notes',
        'verified_at',
    ];

    protected $casts = [
        'verified_at' => 'datetime',
        'mapping_confidence' => 'decimal:2',
    ];

    public function hadithEntry(): BelongsTo
    {
        return $this->belongsTo(HadithEntry::class, 'hadith_entry_id');
    }

    public function source(): BelongsTo
    {
        return $this->belongsTo(HadithSource::class, 'source_id');
    }
}
