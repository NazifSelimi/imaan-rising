<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        DB::statement('ALTER TABLE hadith_language_entries MODIFY title TEXT NULL');
        DB::statement('ALTER TABLE hadith_language_entries MODIFY title_ar TEXT NULL');
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        DB::statement('ALTER TABLE hadith_language_entries MODIFY title VARCHAR(255) NULL');
        DB::statement('ALTER TABLE hadith_language_entries MODIFY title_ar VARCHAR(255) NULL');
    }
};
