import { parseBulkFile, MAX_BULK_ITEMS } from './bulkFileParser';

// File.text()/arrayBuffer() polyfill for jsdom.
function makeTextFile(name: string, content: string): File {
    const file = new File([content], name, { type: 'text/plain' });
    if (!file.text) {
        Object.defineProperty(file, 'text', { value: () => Promise.resolve(content) });
    }
    return file;
}

describe('parseBulkFile', () => {
    it('splits CSV/TXT content on newlines, commas, semicolons and tabs', async () => {
        const file = makeTextFile(
            'parts.csv',
            'KMHE341EBHA000000\n1004430, 34116761252;brake pads for a golf\t1004430',
        );
        const items = await parseBulkFile(file);
        expect(items).toEqual([
            'KMHE341EBHA000000',
            '1004430',
            '34116761252',
            'brake pads for a golf',
        ]);
    });

    it('trims, dedupes case-insensitively and caps at the server limit', async () => {
        const lines = Array.from({ length: 80 }, (_, i) => `PN-${i}`).join('\n');
        const items = await parseBulkFile(makeTextFile('big.txt', lines));
        expect(items).toHaveLength(MAX_BULK_ITEMS);

        const duped = await parseBulkFile(makeTextFile('dupes.txt', 'abc\nABC\n  abc  '));
        expect(duped).toEqual(['abc']);
    });

    it('rejects files with no searchable entries', async () => {
        await expect(parseBulkFile(makeTextFile('empty.csv', ' \n ;, \n'))).rejects.toThrow(
            /no searchable entries/,
        );
    });
});
