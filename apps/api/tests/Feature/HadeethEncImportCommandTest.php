<?php

namespace Tests\Feature;

use App\Models\HadithLanguageDataset;
use Database\Seeders\HadithCollectionSeeder;
use Database\Seeders\HadithLanguageDatasetSeeder;
use Database\Seeders\HadithSourceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;
use ZipArchive;

class HadeethEncImportCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_imports_curated_albanian_hadith_dataset_from_hadeethenc(): void
    {
        $this->seed([
            HadithSourceSeeder::class,
            HadithCollectionSeeder::class,
            HadithLanguageDatasetSeeder::class,
        ]);

        Http::fake([
            'https://hadeethenc.com/browse/download/sq' => Http::response(
                $this->makeSpreadsheet([
                    ['#---------------------------' . "\n" . '# Source: https://hadeethenc.com/sq' . "\n" . '# Last update: 2026-02-17 12:15:16 (v1.34.0)'],
                    ['id', 'title_ar', 'title', 'hadith_text_ar', 'hadith_text', 'explanation_ar', 'explanation', 'benefits_ar', 'benefits', 'grade_ar', 'takhrij_ar', 'grade', 'takhrij', 'lang', 'link'],
                    ['2753', 'عنوان', 'Titulli', 'النص العربي', 'Teksti shqip', 'شرح عربي', 'Shpjegim', 'فوائد', 'Dobitë', 'صحيح', 'متفق عليه', '[Ky hadith është sahih]', '[Muttefek alejhi]', 'sq', 'https://hadeethenc.com/sq/browse/hadith/2753'],
                ]),
                200,
                ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
            ),
        ]);

        $this->artisan('hadith:import-curated', ['--locales' => ['sq']])
            ->assertSuccessful()
            ->expectsOutputToContain('Imported 1 curated hadith records for encyclopedia-sq [sq]');

        $dataset = HadithLanguageDataset::query()->where('slug', 'encyclopedia-sq')->firstOrFail();

        $this->assertSame('ready', $dataset->status);
        $this->assertSame('v1.34.0', $dataset->version);
        $this->assertDatabaseHas('hadith_language_entries', [
            'dataset_id' => $dataset->id,
            'source_reference' => 'hadeethenc:sq:2753',
            'title' => 'Titulli',
            'text' => 'Teksti shqip',
            'grade' => '[Ky hadith është sahih]',
            'verification_status' => 'verified',
            'external_link' => 'https://hadeethenc.com/sq/browse/hadith/2753',
        ]);
    }

    /**
     * @param array<int, array<int, string>> $rows
     */
    private function makeSpreadsheet(array $rows): string
    {
        $temp = tempnam(sys_get_temp_dir(), 'xlsx_');
        $zip = new ZipArchive();
        $zip->open($temp, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        $sharedStrings = [];
        $stringIndexes = [];
        $sheetRows = [];

        foreach ($rows as $rowIndex => $row) {
            $cells = [];
            foreach ($row as $colIndex => $value) {
                $cellRef = chr(65 + $colIndex) . ($rowIndex + 1);
                if (! isset($stringIndexes[$value])) {
                    $stringIndexes[$value] = count($sharedStrings);
                    $sharedStrings[] = $value;
                }
                $cells[] = '<c r="' . $cellRef . '" t="s"><v>' . $stringIndexes[$value] . '</v></c>';
            }
            $sheetRows[] = '<row r="' . ($rowIndex + 1) . '">' . implode('', $cells) . '</row>';
        }

        $sharedXmlItems = implode('', array_map(
            fn ($value) => '<si><t>' . htmlspecialchars($value, ENT_XML1) . '</t></si>',
            $sharedStrings
        ));

        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?>'
            . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            . '<Default Extension="xml" ContentType="application/xml"/>'
            . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            . '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>'
            . '</Types>');
        $zip->addFromString('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            . '</Relationships>');
        $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8"?>'
            . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<sheets><sheet name="Worksheet" sheetId="1" r:id="rId1"/></sheets></workbook>');
        $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>'
            . '</Relationships>');
        $zip->addFromString('xl/sharedStrings.xml', '<?xml version="1.0" encoding="UTF-8"?>'
            . '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="' . count($sharedStrings) . '" uniqueCount="' . count($sharedStrings) . '">'
            . $sharedXmlItems
            . '</sst>');
        $zip->addFromString('xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8"?>'
            . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . '<sheetData>' . implode('', $sheetRows) . '</sheetData>'
            . '</worksheet>');

        $zip->close();

        $binary = file_get_contents($temp) ?: '';
        @unlink($temp);

        return $binary;
    }
}
