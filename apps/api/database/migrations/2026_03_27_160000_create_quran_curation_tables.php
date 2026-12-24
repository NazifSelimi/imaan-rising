<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quran_sources', function (Blueprint $table) {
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

        Schema::create('quran_editions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('source_id')->nullable()->constrained('quran_sources')->nullOnDelete();
            $table->string('identifier')->unique();
            $table->string('locale', 8)->index();
            $table->string('language_name')->nullable();
            $table->string('text_type')->default('translation')->index();
            $table->string('name');
            $table->string('translator_name')->nullable();
            $table->string('version')->nullable();
            $table->boolean('is_default')->default(false);
            $table->string('status')->default('ready');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('quran_surahs', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('number')->unique();
            $table->string('arabic_name');
            $table->string('transliterated_name');
            $table->string('translated_name');
            $table->string('revelation_type');
            $table->unsignedSmallInteger('ayah_count');
            $table->timestamps();
        });

        Schema::create('quran_ayahs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('surah_id')->constrained('quran_surahs')->cascadeOnDelete();
            $table->unsignedInteger('quran_number')->unique();
            $table->unsignedSmallInteger('number_in_surah');
            $table->unsignedTinyInteger('juz');
            $table->unsignedTinyInteger('manzil')->nullable();
            $table->unsignedSmallInteger('page');
            $table->unsignedSmallInteger('ruku')->nullable();
            $table->unsignedSmallInteger('hizb_quarter')->nullable();
            $table->string('sajdah_type')->nullable();
            $table->timestamps();

            $table->unique(['surah_id', 'number_in_surah'], 'quran_ayahs_surah_ayah_unique');
        });

        Schema::create('quran_ayah_texts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ayah_id')->constrained('quran_ayahs')->cascadeOnDelete();
            $table->foreignId('edition_id')->constrained('quran_editions')->cascadeOnDelete();
            $table->text('text');
            $table->text('footnotes')->nullable();
            $table->string('source_reference')->nullable();
            $table->string('verification_status')->default('verified');
            $table->string('text_hash', 64)->index();
            $table->timestamps();

            $table->unique(['ayah_id', 'edition_id'], 'quran_ayah_texts_ayah_edition_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quran_ayah_texts');
        Schema::dropIfExists('quran_ayahs');
        Schema::dropIfExists('quran_surahs');
        Schema::dropIfExists('quran_editions');
        Schema::dropIfExists('quran_sources');
    }
};
