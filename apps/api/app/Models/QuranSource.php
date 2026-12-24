<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QuranSource extends Model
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

    public function editions(): HasMany
    {
        return $this->hasMany(QuranEdition::class, 'source_id');
    }
}
