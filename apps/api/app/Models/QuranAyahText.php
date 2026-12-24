<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuranAyahText extends Model
{
    use HasFactory;

    protected $fillable = [
        'ayah_id',
        'edition_id',
        'text',
        'footnotes',
        'source_reference',
        'verification_status',
        'text_hash',
    ];

    public function ayah(): BelongsTo
    {
        return $this->belongsTo(QuranAyah::class, 'ayah_id');
    }

    public function edition(): BelongsTo
    {
        return $this->belongsTo(QuranEdition::class, 'edition_id');
    }
}
