<?php

namespace App\Console\Commands;

use App\Models\QuranAyah;
use App\Models\QuranAyahText;
use App\Models\QuranEdition;
use App\Models\QuranSurah;
use Illuminate\Console\Command;

class AuditQuranDataCommand extends Command
{
    protected $signature = 'quran:audit';

    protected $description = 'Audit imported Quran data for completeness and structural integrity.';

    public function handle(): int
    {
        $issues = [];

        $surahCount = QuranSurah::query()->count();
        $ayahCount = QuranAyah::query()->count();
        $textCount = QuranAyahText::query()->count();
        $editionCount = QuranEdition::query()->count();

        $this->line(sprintf('Surahs: %d', $surahCount));
        $this->line(sprintf('Ayahs: %d', $ayahCount));
        $this->line(sprintf('Ayah texts: %d', $textCount));
        $this->line(sprintf('Editions: %d', $editionCount));

        if ($surahCount !== 114) {
            $issues[] = "Expected 114 surahs but found {$surahCount}.";
        }

        if ($ayahCount !== 6236) {
            $issues[] = "Expected 6236 ayahs but found {$ayahCount}.";
        }

        $surahMismatches = QuranSurah::query()
            ->withCount('ayahs')
            ->get()
            ->filter(fn (QuranSurah $surah) => (int) $surah->ayah_count !== (int) $surah->ayahs_count)
            ->values();

        if ($surahMismatches->isNotEmpty()) {
            $issues[] = 'Some surahs have mismatched ayah counts: '
                . $surahMismatches
                    ->map(fn (QuranSurah $surah) => sprintf(
                        '%d(expected %d, actual %d)',
                        $surah->number,
                        $surah->ayah_count,
                        $surah->ayahs_count
                    ))
                    ->implode(', ');
        }

        $editionCoverage = QuranEdition::query()
            ->withCount('ayahTexts')
            ->orderBy('identifier')
            ->get()
            ->map(fn (QuranEdition $edition) => [
                'identifier' => $edition->identifier,
                'locale' => $edition->locale,
                'text_type' => $edition->text_type,
                'count' => $edition->ayah_texts_count,
            ]);

        foreach ($editionCoverage as $coverage) {
            if ((int) $coverage['count'] !== 6236) {
                $issues[] = sprintf(
                    'Edition [%s] is incomplete: expected 6236 ayah texts, found %d.',
                    $coverage['identifier'],
                    $coverage['count']
                );
            }
        }

        $duplicateTextRows = QuranAyahText::query()
            ->selectRaw('ayah_id, edition_id, COUNT(*) as duplicate_count')
            ->groupBy('ayah_id', 'edition_id')
            ->havingRaw('COUNT(*) > 1')
            ->get();

        if ($duplicateTextRows->isNotEmpty()) {
            $issues[] = sprintf('Found %d duplicate ayah text row group(s).', $duplicateTextRows->count());
        }

        $missingArabicAyahs = QuranAyah::query()
            ->whereDoesntHave('texts', fn ($query) => $query->whereHas('edition', fn ($editionQuery) => $editionQuery->where('identifier', 'ar.quran')))
            ->count();

        if ($missingArabicAyahs > 0) {
            $issues[] = sprintf('%d ayahs are missing canonical Arabic text.', $missingArabicAyahs);
        }

        $this->newLine();
        $this->table(
            ['Edition', 'Locale', 'Type', 'Ayah Text Count'],
            $editionCoverage->map(fn (array $coverage) => [
                $coverage['identifier'],
                $coverage['locale'],
                $coverage['text_type'],
                $coverage['count'],
            ])->all()
        );

        if ($issues === []) {
            $this->newLine();
            $this->info('Quran audit passed. Imported Quran data is structurally complete.');

            return self::SUCCESS;
        }

        $this->newLine();
        $this->error('Quran audit found issues:');
        foreach ($issues as $issue) {
            $this->line('- ' . $issue);
        }

        return self::FAILURE;
    }
}
