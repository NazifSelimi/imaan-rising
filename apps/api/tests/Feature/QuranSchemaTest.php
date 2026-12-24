<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class QuranSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_quran_curation_tables_are_created(): void
    {
        $this->assertTrue(Schema::hasTable('quran_sources'));
        $this->assertTrue(Schema::hasTable('quran_editions'));
        $this->assertTrue(Schema::hasTable('quran_surahs'));
        $this->assertTrue(Schema::hasTable('quran_ayahs'));
        $this->assertTrue(Schema::hasTable('quran_ayah_texts'));
    }

    public function test_quran_edition_table_has_import_ready_columns(): void
    {
        $this->assertTrue(Schema::hasColumns('quran_editions', [
            'source_id',
            'identifier',
            'locale',
            'text_type',
            'is_default',
            'status',
        ]));
    }

    public function test_quran_ayah_text_table_has_integrity_columns(): void
    {
        $this->assertTrue(Schema::hasColumns('quran_ayah_texts', [
            'ayah_id',
            'edition_id',
            'footnotes',
            'verification_status',
            'text_hash',
        ]));
    }
}
