<?php

namespace App\Services\Hadith;

use App\Models\HadithLanguageDataset;
use App\Models\HadithLanguageEntry;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use RuntimeException;
use SimpleXMLElement;
use ZipArchive;

class HadeethEncImportService
{
    public function importDataset(HadithLanguageDataset $dataset, ?int $limit = null): array
    {
        if ($dataset->source?->slug !== 'hadeethenc') {
            throw new InvalidArgumentException("Dataset [{$dataset->slug}] is not backed by HadeethEnc.");
        }

        $downloadKey = $dataset->source_dataset_key ?: $dataset->locale;
        $baseUrl = rtrim((string) config('hadith.sources.hadeethenc.base_url'), '/');

        try {
            $response = Http::timeout(60)
                ->get("{$baseUrl}/browse/download/{$downloadKey}")
                ->throw();
        } catch (RequestException $exception) {
            throw new InvalidArgumentException(
                "Unable to fetch HadeethEnc dataset [{$dataset->slug}] from upstream source. Upstream status: "
                . ($exception->response?->status() ?? 'unknown')
            );
        }

        [$rows, $meta] = $this->parseSpreadsheet($response->body());

        $processed = 0;

        foreach ($rows as $row) {
            if ($limit !== null && $processed >= $limit) {
                break;
            }

            $id = trim((string) ($row['id'] ?? ''));
            $text = trim((string) ($row['hadith_text'] ?? ''));

            if ($id === '' || $text === '') {
                continue;
            }

            $sourceReference = "hadeethenc:{$dataset->locale}:{$id}";

            HadithLanguageEntry::query()->updateOrCreate(
                [
                    'dataset_id' => $dataset->id,
                    'source_reference' => $sourceReference,
                ],
                [
                    'hadith_number' => is_numeric($id) ? (int) $id : null,
                    'title' => $this->nullableString($row['title'] ?? null),
                    'title_ar' => $this->nullableString($row['title_ar'] ?? null),
                    'arabic_text' => $this->nullableString($row['hadith_text_ar'] ?? null),
                    'text' => $text,
                    'explanation' => $this->nullableString($row['explanation'] ?? null),
                    'explanation_ar' => $this->nullableString($row['explanation_ar'] ?? null),
                    'benefits' => $this->nullableString($row['benefits'] ?? null),
                    'benefits_ar' => $this->nullableString($row['benefits_ar'] ?? null),
                    'grade' => $this->nullableString($row['grade'] ?? null) ?? 'Sahih',
                    'grade_source' => $this->nullableString($row['takhrij'] ?? null)
                        ?? $this->nullableString($row['takhrij_ar'] ?? null),
                    'verification_status' => 'verified',
                    'verification_notes' => 'Imported from HadeethEnc as a standalone curated authentic-language dataset. Do not assume direct Bukhari/Muslim number equivalence.',
                    'source_hash' => hash('sha256', implode('|', [
                        $dataset->slug,
                        $id,
                        $text,
                    ])),
                    'external_link' => $this->nullableString($row['link'] ?? null),
                ]
            );

            $processed++;
        }

        $dataset->forceFill([
            'version' => $meta['version'] ?? $dataset->version,
            'status' => $processed > 0 ? 'ready' : $dataset->status,
            'notes' => $meta['source'] ?? $dataset->notes,
        ])->save();

        return [
            'dataset' => $dataset->slug,
            'locale' => $dataset->locale,
            'processed' => $processed,
            'limited' => $limit !== null,
            'version' => $meta['version'] ?? null,
        ];
    }

    /**
     * @return array{0: array<int, array<string, string>>, 1: array<string, string>}
     */
    private function parseSpreadsheet(string $binary): array
    {
        $tempPath = tempnam(sys_get_temp_dir(), 'hadeethenc_');
        if ($tempPath === false) {
            throw new RuntimeException('Unable to allocate a temporary file for HadeethEnc import.');
        }

        file_put_contents($tempPath, $binary);

        $zip = new ZipArchive();
        if ($zip->open($tempPath) !== true) {
            @unlink($tempPath);
            throw new RuntimeException('Unable to open HadeethEnc spreadsheet archive.');
        }

        $sharedStrings = $this->loadSharedStrings($zip);
        $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
        $zip->close();
        @unlink($tempPath);

        if (! is_string($sheetXml)) {
            throw new RuntimeException('HadeethEnc spreadsheet is missing the primary worksheet.');
        }

        $sheet = new SimpleXMLElement($sheetXml);
        $sheet->registerXPathNamespace('a', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');
        $rows = $sheet->xpath('//a:sheetData/a:row');

        if (! is_array($rows) || count($rows) < 2) {
            throw new RuntimeException('HadeethEnc spreadsheet did not contain enough rows to import.');
        }

        $metaRow = $this->extractRowValues($rows[0], $sharedStrings);
        $headerRow = $this->extractRowValues($rows[1], $sharedStrings);
        $headers = array_values(array_filter(array_map(
            fn ($header) => trim((string) $header),
            $headerRow
        ), fn ($header) => $header !== ''));

        $dataRows = [];
        foreach (array_slice($rows, 2) as $row) {
            $values = $this->extractRowValues($row, $sharedStrings);
            if ($values === []) {
                continue;
            }

            $assoc = [];
            foreach ($headers as $index => $header) {
                $assoc[$header] = $values[$index] ?? '';
            }

            $dataRows[] = $assoc;
        }

        return [$dataRows, $this->parseMeta($metaRow[0] ?? '')];
    }

    /**
     * @return array<int, string>
     */
    private function loadSharedStrings(ZipArchive $zip): array
    {
        $xml = $zip->getFromName('xl/sharedStrings.xml');
        if (! is_string($xml)) {
            return [];
        }

        $shared = new SimpleXMLElement($xml);
        $shared->registerXPathNamespace('a', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');

        $strings = [];
        foreach ($shared->xpath('//a:si') as $item) {
            $item->registerXPathNamespace('a', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');
            $textNodes = $item->xpath('.//a:t');
            $strings[] = collect($textNodes ?: [])
                ->map(fn ($node) => (string) $node)
                ->implode('');
        }

        return $strings;
    }

    /**
     * @param array<int, string> $sharedStrings
     * @return array<int, string>
     */
    private function extractRowValues(SimpleXMLElement $row, array $sharedStrings): array
    {
        $row->registerXPathNamespace('a', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');
        $cells = $row->xpath('./a:c');
        if (! is_array($cells)) {
            return [];
        }

        $values = [];

        foreach ($cells as $cell) {
            $cell->registerXPathNamespace('a', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');
            $attributes = $cell->attributes();
            $type = isset($attributes['t']) ? (string) $attributes['t'] : null;
            $valueNode = $cell->xpath('./a:v');
            $raw = isset($valueNode[0]) ? (string) $valueNode[0] : '';

            if ($type === 's' && $raw !== '' && isset($sharedStrings[(int) $raw])) {
                $values[] = $sharedStrings[(int) $raw];
                continue;
            }

            $values[] = $raw;
        }

        return $values;
    }

    /**
     * @return array<string, string>
     */
    private function parseMeta(string $meta): array
    {
        $parsed = [];

        if (preg_match('/Last update:\s+.*\((v[^)]+)\)/i', $meta, $matches) === 1) {
            $parsed['version'] = $matches[1];
        }

        if (preg_match('/Source:\s+([^\n]+)/i', $meta, $matches) === 1) {
            $parsed['source'] = trim($matches[1]);
        }

        return $parsed;
    }

    private function nullableString(?string $value): ?string
    {
        $value = trim((string) $value);

        return $value !== '' ? $value : null;
    }
}
