// Parses an uploaded bulk-search file (CSV/TXT/XLS/XLSX) into search items —
// one VIN / part number / description per cell or line. No mock data: what
// the user uploads is what gets searched.

import * as XLSX from 'xlsx';

/** Matches the server-side cap (BulkSearchService MAX_BULK_ITEMS). */
export const MAX_BULK_ITEMS = 50;

function normalize(rawItems: string[]): string[] {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const raw of rawItems) {
    const text = raw.trim();
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(text);
    if (items.length >= MAX_BULK_ITEMS) break;
  }
  return items;
}

async function parseSpreadsheet(file: File): Promise<string[]> {
  const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!firstSheet) return [];
  const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(firstSheet, {
    header: 1,
    raw: false,
  });
  return rows.flat().map((cell) => String(cell ?? ''));
}

async function parseText(file: File): Promise<string[]> {
  const text = await file.text();
  return text.split(/[\r\n;,\t]+/);
}

/**
 * File → deduped, capped list of search items.
 * Throws with a user-facing message on unreadable/empty files.
 */
export async function parseBulkFile(file: File): Promise<string[]> {
  const isSpreadsheet = /\.(xlsx?|xlsm)$/i.test(file.name);
  let raw: string[];
  try {
    raw = isSpreadsheet ? await parseSpreadsheet(file) : await parseText(file);
  } catch {
    throw new Error(`Could not read '${file.name}'. Use a CSV, TXT or Excel file.`);
  }
  const items = normalize(raw);
  if (items.length === 0) {
    throw new Error(
      `'${file.name}' contains no searchable entries. Add one VIN or part number per line.`,
    );
  }
  return items;
}
