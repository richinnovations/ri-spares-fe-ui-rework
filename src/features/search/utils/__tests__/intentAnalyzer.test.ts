import {
    autoDetectMode,
    hasPartNumberToken,
    isPartNumberLike,
    isPartNumberToken,
} from '../intentAnalyzer';

// Checksum-valid VIN (position 9 check digit verified against isValidVIN's ISO 3779 table).
const VALID_VIN = '1HGCM82633A004352';
// Same string with the last digit bumped — 17 chars but fails the checksum.
const INVALID_VIN = '1HGCM82633A004353';

describe('isPartNumberToken', () => {
    it.each(['PLQ4', 'PLQ4123', '34-116A', 'PLQ-4', '0986452041', '34-116-761'])(
        'accepts part-number-shaped token %s',
        (token) => {
            expect(isPartNumberToken(token)).toBe(true);
        },
    );

    it.each([
        ['Q7', 'mixed but shorter than 4 chars'],
        ['2015', 'digits-only length 4 (model year)'],
        ['12-34', 'digits-only length 4 after dash strip'],
        ['brake-pads', 'no digit'],
        ['PLQ4123!', 'charset violation'],
        ['', 'empty'],
        ['A1'.repeat(26), 'longer than 50 chars'],
    ])('rejects %s (%s)', (token) => {
        expect(isPartNumberToken(token)).toBe(false);
    });
});

describe('hasPartNumberToken', () => {
    it('finds a qualifying token inside a longer query', () => {
        expect(hasPartNumberToken('brake pad PLQ4123')).toBe(true);
    });

    it('is false when no token qualifies', () => {
        expect(hasPartNumberToken('Audi Q7')).toBe(false);
    });

    it('is false for empty input', () => {
        expect(hasPartNumberToken('')).toBe(false);
    });

    it('does not tighten the loose envelope used for pinned-PART lookups', () => {
        expect(isPartNumberLike('Audi Q7')).toBe(true);
    });
});

describe('autoDetectMode', () => {
    it.each([
        'Audi Q7',
        'audi 2015',
        'brake pads',
        'brake-pads',
        'asdfgh',
        '',
        '   ',
    ])('keeps smart search for %j', (query) => {
        expect(autoDetectMode(query)).toBe('SEMANTIC');
    });

    it.each([
        'PLQ4',
        '0986452041',
        '34-116-761',
        'brake pad PLQ4123',
        'brake pad, PLQ4123',
        // Documented tradeoff: 4-char mixed model codes qualify; manual pinning is the escape hatch.
        'BMW 320i',
    ])('switches to part search for %j', (query) => {
        expect(autoDetectMode(query)).toBe('PART');
    });

    it('prefers VIN for a checksum-valid 17-char VIN', () => {
        expect(autoDetectMode(VALID_VIN)).toBe('VIN');
    });

    it('treats a 17-char string with a bad checksum as a part number', () => {
        expect(autoDetectMode(INVALID_VIN)).toBe('PART');
    });

    it('flags multiple space-separated VINs', () => {
        expect(autoDetectMode(`${VALID_VIN} ${VALID_VIN}`)).toBe('INVALID_MULTIPLE_VIN');
    });

    it('flags two concatenated VINs (34 chars, no delimiter)', () => {
        expect(autoDetectMode(`${VALID_VIN}${VALID_VIN}`)).toBe('INVALID_MULTIPLE_VIN');
    });
});
