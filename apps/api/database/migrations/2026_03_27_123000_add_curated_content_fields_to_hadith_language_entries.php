<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hadith_language_entries', function (Blueprint $table) {
            $table->string('title')->nullable()->after('hadith_number');
            $table->string('title_ar')->nullable()->after('title');
            $table->text('explanation')->nullable()->after('text');
            $table->text('explanation_ar')->nullable()->after('explanation');
            $table->text('benefits')->nullable()->after('explanation_ar');
            $table->text('benefits_ar')->nullable()->after('benefits');
            $table->string('external_link')->nullable()->after('source_hash');
        });
    }

    public function down(): void
    {
        Schema::table('hadith_language_entries', function (Blueprint $table) {
            $table->dropColumn([
                'title',
                'title_ar',
                'explanation',
                'explanation_ar',
                'benefits',
                'benefits_ar',
                'external_link',
            ]);
        });
    }
};
