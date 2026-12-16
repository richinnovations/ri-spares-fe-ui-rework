import { SearchModeId } from '@/features/shared/config/searchModes';
import { isValidVIN } from '@/features/shared/utils/vin';

export type ExtendedSearchModeId = SearchModeId | 'INVALID_MULTIPLE_VIN';

/**
 * Heuristics to identify common keyboard mashing or gibberish to prompt
 * spelling checks during semantic search.
 */
export const isGibberish = (str: string): boolean => {
    const clean = str.trim().toLowerCase();
    if (clean.length < 4) return false;

    // 1. Strings with 5+ consecutive consonants (excluding y)
    if (/[bcdfghjklmnpqrstvwxz]{5,}/.test(clean)) return true;

    // 2. Strings with 3+ identical consecutive letters
    if (/([a-z])\1\1/.test(clean)) return true;

    // 3. Long strings (10+ chars) with no spaces or vowels
    if (/^[bcdfghjklmnpqrstvwxz]+$/.test(clean) && clean.length > 9) return true;

    // 4. Common keyboard mashes
    const smashes = ['asdf', 'fdsa', 'qwer', 'rewq', 'zxcv', 'vcxz', 'hjkl', 'lkjh'];
    if (smashes.some(s => clean.includes(s))) return true;

    return false;
};

// VIN validation moved to the shared utils so the garage add-vehicle flow can
// use the SAME implementation; re-exported here for existing importers.
export { isValidVIN };

/**
 * Loose part-number bounds: 3–50 chars of letters/digits/dashes/spaces. This is the
 * charset/length envelope only (no digit requirement) so a pinned PART mode can fire a
 * lookup for any plausible part string. Auto-detection uses the stricter
 * isPartNumberToken instead.
 */
export const isPartNumberLike = (query: string): boolean =>
    /^[a-zA-Z0-9-\s]{3,50}$/.test(query.trim());

/**
 * Token-level part-number shape. A token qualifies if, after stripping dashes, it
 * contains a digit AND either mixes letters+digits at length >= 4 ("PLQ4", "34-116A")
 * or is digits-only at length >= 5 ("0986452041"). Digits-only length 4 is excluded on
 * purpose: "2015" is almost always a model year, not a part number.
 */
export const isPartNumberToken = (token: string): boolean => {
    if (!/^[A-Za-z0-9-]+$/.test(token)) return false;
    const stripped = token.replace(/-/g, '');
    if (stripped.length > 50 || !/\d/.test(stripped)) return false;
    if (/^\d+$/.test(stripped)) return stripped.length >= 5;
    return stripped.length >= 4;
};

/** True when any whitespace/comma-separated token of the query is part-number-shaped. */
export const hasPartNumberToken = (query: string): boolean =>
    query.trim().split(/[\s,]+/).filter(Boolean).some(isPartNumberToken);

/**
 * Infers the search mode (VIN, PART, SEMANTIC) based on string patterns.
 */
export const autoDetectMode = (query: string): ExtendedSearchModeId => {
    const clean = query.trim();
    const parts = clean.split(/[\s,]+/).filter(Boolean);

    // 1. Detect multiple potential VINs
    // Case A: Separated by spaces/commas
    const vinLikeParts = parts.filter(p => p.length === 17);
    if (vinLikeParts.length > 1) {
        return 'INVALID_MULTIPLE_VIN';
    }

    // Case B: Concatenated without delimiters (e.g. 34 characters for 2 VINs)
    if (clean.length === 34 && /^[A-Z0-9]+$/i.test(clean)) {
        return 'INVALID_MULTIPLE_VIN';
    }

    // 2. Strict Single VIN check
    if (parts.length === 1 && parts[0].length === 17) {
        if (isValidVIN(parts[0])) {
            return 'VIN';
        }
    }

    // 3. Part search: only when a token is genuinely part-number-shaped.
    if (parts.some(isPartNumberToken)) {
        return 'PART';
    }

    // 4. Everything else defaults back to Semantic
    return 'SEMANTIC';
};
