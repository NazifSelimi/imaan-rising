<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hadith_sources', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('kind')->default('api');
            $table->string('base_url')->nullable();
            $table->string('license_url')->nullable();
            $table->string('version')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('hadith_collections', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('arabic_name')->nullable();
            $table->string('authenticity_level')->default('sahih');
            $table->foreignId('primary_source_id')->nullable()->constrained('hadith_sources')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('hadith_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('collection_id')->constrained('hadith_collections')->cascadeOnDelete();
            $table->foreignId('source_id')->nullable()->constrained('hadith_sources')->nullOnDelete();
            $table->string('canonical_key')->unique();
            $table->string('source_reference')->nullable();
            $table->unsignedInteger('book_number')->nullable();
            $table->string('book_name')->nullable();
            $table->unsignedInteger('chapter_number')->nullable();
            $table->string('chapter_name')->nullable();
            $table->unsignedInteger('hadith_number');
            $table->text('arabic_text');
            $table->string('grade')->default('Sahih');
            $table->string('grade_source')->nullable();
            $table->string('verification_status')->default('verified');
            $table->text('verification_notes')->nullable();
            $table->string('arabic_hash', 64)->index();
            $table->timestamps();

            $table->unique(['collection_id', 'book_number', 'hadith_number'], 'hadith_entries_collection_book_hadith_unique');
        });

        Schema::create('hadith_translations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hadith_entry_id')->constrained('hadith_entries')->cascadeOnDelete();
            $table->foreignId('source_id')->nullable()->constrained('hadith_sources')->nullOnDelete();
            $table->string('locale', 8)->index();
            $table->string('translator_name')->nullable();
            $table->text('text');
            $table->string('source_reference')->nullable();
            $table->string('mapping_status')->default('needs_review');
            $table->decimal('mapping_confidence', 5, 2)->nullable();
            $table->text('mapping_notes')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->unique(['hadith_entry_id', 'locale'], 'hadith_translations_entry_locale_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hadith_translations');
        Schema::dropIfExists('hadith_entries');
        Schema::dropIfExists('hadith_collections');
        Schema::dropIfExists('hadith_sources');
    }
};
