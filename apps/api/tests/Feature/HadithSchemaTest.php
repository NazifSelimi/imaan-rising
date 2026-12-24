<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class HadithSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_hadith_curation_tables_are_created(): void
    {
        $this->assertTrue(Schema::hasTable('hadith_sources'));
        $this->assertTrue(Schema::hasTable('hadith_collections'));
        $this->assertTrue(Schema::hasTable('hadith_entries'));
        $this->assertTrue(Schema::hasTable('hadith_translations'));
        $this->assertTrue(Schema::hasTable('hadith_language_datasets'));
        $this->assertTrue(Schema::hasTable('hadith_language_entries'));
    }

    public function test_hadith_translation_table_has_verification_columns(): void
    {
        $this->assertTrue(Schema::hasColumns('hadith_translations', [
            'locale',
            'mapping_status',
            'mapping_confidence',
            'mapping_notes',
            'verified_at',
        ]));
    }

    public function test_hadith_language_dataset_tables_have_expected_columns(): void
    {
        $this->assertTrue(Schema::hasColumns('hadith_language_datasets', [
            'locale',
            'dataset_kind',
            'mapping_strategy',
            'status',
        ]));

        $this->assertTrue(Schema::hasColumns('hadith_language_entries', [
            'dataset_id',
            'text',
            'verification_status',
        ]));
    }
}
