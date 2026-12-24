<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HadithLanguageEntry extends Model
{
    use HasFactory;

    protected $fillable = [
        'dataset_id',
        'source_reference',
        'book_number',
        'book_name',
        'chapter_number',
        'chapter_name',
        'hadith_number',
        'title',
        'title_ar',
        'arabic_text',
        'text',
        'explanation',
        'explanation_ar',
        'benefits',
        'benefits_ar',
        'narrator',
        'grade',
        'grade_source',
        'verification_status',
        'verification_notes',
        'source_hash',
        'external_link',
    ];

    public function dataset(): BelongsTo
    {
        return $this->belongsTo(HadithLanguageDataset::class, 'dataset_id');
    }
}
