<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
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

    /**
     * Keeps only hadiths whose grade says sahih, or that Bukhari or Muslim narrate.
     * Hasan, "its chain is sound", and entries that only name another book are left out:
     * the source marks all of them as verified, which is not the same as sahih.
     */
    public function scopeSahih(Builder $query): Builder
    {
        $accepted = [
            'sahih', 'Сахих', 'сахих', 'صحيح', 'Vjerodostojan', 'uttefekun', 'mutefekun', 'متفق عليه',
            'Hadis bilježi imam Buhari', 'Hadis bilježi imam Muslim', 'رواه البخاري', 'رواه مسلم',
        ];
        $rejected = [
            'hasan', 'hasen', 'حسن', 'Isnad', 'Senedi', 'Lanac prenosilaca', 'إسناده', 'ضعيف', 'daif', 'da\'if',
            // Narrations Bukhari cites without a chain or in another book, or that are only similar.
            'imam Buhari bez', 'imam Buhari u djelu', 'Sličan hadis',
        ];

        $query->where(function (Builder $grades) use ($accepted) {
            foreach ($accepted as $term) {
                $grades->orWhere('grade', 'like', "%{$term}%");
            }
        });
        foreach ($rejected as $term) {
            $query->where('grade', 'not like', "%{$term}%");
        }

        return $query;
    }
}
