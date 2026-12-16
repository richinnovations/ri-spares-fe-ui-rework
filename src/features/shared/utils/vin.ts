/**
 * VIN syntax validation (ISO 3779) — the single client-side implementation,
 * shared by hero-search mode detection and the garage add-vehicle flow. The
 * server (partlogiq-server `vin.util.ts`) and resolver (apresolver `vin.py`)
 * carry ports with identical semantics, so the three layers never disagree.
 */
export const isValidVIN = (vin: string): boolean => {
    const v = vin.trim().toUpperCase();

    // 1. Basic Structure: 17 chars, Alphanumeric
    if (!/^[A-Z0-9]{17}$/.test(v)) return false;

    // 2. Forbidden Characters: I, O, Q are never allowed in any position
    if (/[IOQ]/.test(v)) return false;

    // 3. Position 10 (Year) Validation: Cannot be I, O, Q, U, Z, or 0
    const yearChar = v[9];
    if (/[IOQUZ0]/.test(yearChar)) return false;

    // 4. VIS (Section 3): The last 4 characters MUST be numeric for standard vehicles
    const lastFour = v.slice(13);
    if (!/^\d{4}$/.test(lastFour)) return false;

    // 5. Checksum Validation (North American Standard - common globally)
    // Weights: 8 7 6 5 4 3 2 10 0 9 8 7 6 5 4 3 2
    const weights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
    const translit: Record<string, number> = {
        'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7, 'H': 8,
        'J': 1, 'K': 2, 'L': 3, 'M': 4, 'N': 5, 'P': 7, 'R': 9,
        'S': 2, 'T': 3, 'U': 4, 'V': 5, 'W': 6, 'X': 7, 'Y': 8, 'Z': 9
    };

    let sum = 0;
    for (let i = 0; i < 17; i++) {
        const char = v[i];
        const val = /^\d$/.test(char) ? parseInt(char) : translit[char];
        sum += val * weights[i];
    }

    const checkDigit = sum % 11;
    const expected = checkDigit === 10 ? 'X' : checkDigit.toString();

    // STRICTNESS REFINEMENT:
    // North American VINs (WMI 1-5) MUST have a valid checksum.
    // European/Other VINs often use 'Z' as a filler in position 9.
    const isNorthAmerican = /^[1-5]/.test(v);
    const hasZFiller = v[8] === 'Z';

    if (isNorthAmerican) {
        if (v[8] !== expected) return false;
    } else {
        // If not North American, we allow 'Z' as a common filler OR a valid checksum
        if (!hasZFiller && (v[8] !== expected) && !/^[0-9X]$/.test(v[8])) {
            return false;
        }
    }

    return true;
};
