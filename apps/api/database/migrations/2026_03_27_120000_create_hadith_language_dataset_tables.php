<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hadith_language_datasets', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->foreignId('collection_id')->constrained('hadith_collections')->cascadeOnDelete();
            $table->foreignId('source_id')->nullable()->constrained('hadith_sources')->nullOnDelete();
            $table->string('locale', 8)->index();
            $table->string('source_dataset_key')->nullable();
            $table->string('display_name');
            $table->string('dataset_kind')->default('language_specific');
            $table->string('mapping_strategy')->default('standalone_source_dataset');
            $table->string('authenticity_level')->default('sahih');
            $table->string('status')->default('source_needed')->index();
            $table->string('translator_name')->nullable();
            $table->string('version')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['collection_id', 'locale'], 'hadith_language_datasets_collection_locale_unique');
        });

        Schema::create('hadith_language_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dataset_id')->constrained('hadith_language_datasets')->cascadeOnDelete();
            $table->string('source_reference')->nullable();
            $table->unsignedInteger('book_number')->nullable();
            $table->string('book_name')->nullable();
            $table->unsignedInteger('chapter_number')->nullable();
            $table->string('chapter_name')->nullable();
            $table->unsignedInteger('hadith_number')->nullable();
            $table->text('arabic_text')->nullable();
            $table->text('text');
            $table->string('narrator')->nullable();
            $table->string('grade')->default('Sahih');
            $table->string('grade_source')->nullable();
            $table->string('verification_status')->default('verified');
            $table->text('verification_notes')->nullable();
            $table->string('source_hash', 64)->nullable()->index();
            $table->timestamps();

            $table->unique(['dataset_id', 'source_reference'], 'hadith_language_entries_dataset_source_reference_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hadith_language_entries');
        Schema::dropIfExists('hadith_language_datasets');
    }
};
