import { validatePinnedMode, vinPlateGroups } from '../modeValidation';

// Pinned-mode submit validation: only an EXPLICITLY selected VIN/PART mode may
// block; auto-detected modes and semantic/bulk never do.
describe('validatePinnedMode', () => {
  const KNOWN_GOOD_VIN = 'WBA3B1C51EK132693'; // passes isValidVIN (EU, Z-less valid check)

  it('never blocks when the mode is not pinned', () => {
    expect(
      validatePinnedMode({ mode: 'VIN', pinned: false, value: 'brake pads' }).valid,
    ).toBe(true);
    expect(
      validatePinnedMode({ mode: 'PART', pinned: false, value: 'brake pads!' }).valid,
    ).toBe(true);
  });

  it('never blocks SEMANTIC or BULK, pinned or not', () => {
    expect(validatePinnedMode({ mode: 'SEMANTIC', pinned: true, value: '!!!' }).valid).toBe(true);
    expect(validatePinnedMode({ mode: 'BULK', pinned: true, value: '!!!' }).valid).toBe(true);
  });

  describe('pinned VIN mode', () => {
    it('accepts a valid 17-char VIN', () => {
      expect(
        validatePinnedMode({ mode: 'VIN', pinned: true, value: KNOWN_GOOD_VIN }).valid,
      ).toBe(true);
    });

    it('accepts a valid VIN typed in lowercase with padding', () => {
      expect(
        validatePinnedMode({ mode: 'VIN', pinned: true, value: `  ${KNOWN_GOOD_VIN.toLowerCase()} ` })
          .valid,
      ).toBe(true);
    });

    it('rejects wrong length with a count-bearing message', () => {
      const r = validatePinnedMode({ mode: 'VIN', pinned: true, value: 'WBA3B1C51EK' });
      expect(r.valid).toBe(false);
      if (!r.valid) {
        expect(r.reason).toBe('VIN_LENGTH');
        expect(r.message).toContain('17');
        expect(r.message).toContain('11');
      }
    });

    it('rejects illegal characters (words, symbols, I/O/Q)', () => {
      const words = validatePinnedMode({ mode: 'VIN', pinned: true, value: 'brake pads for bmw' });
      expect(words.valid).toBe(false);
      if (!words.valid) expect(words.reason).toBe('VIN_CHARS');

      const ioq = validatePinnedMode({ mode: 'VIN', pinned: true, value: 'WBQ3B1C51EK132693' });
      expect(ioq.valid).toBe(false);
      if (!ioq.valid) expect(ioq.reason).toBe('VIN_CHARS');
    });

    it('rejects a 17-char string that fails VIN structure/checksum', () => {
      // 17 alphanumerics, no I/O/Q, but last four are not numeric.
      const r = validatePinnedMode({ mode: 'VIN', pinned: true, value: 'WBA3B1C51EK13ABCD' });
      expect(r.valid).toBe(false);
      if (!r.valid) expect(r.reason).toBe('VIN_FORMAT');
    });
  });

  describe('pinned PART mode', () => {
    it.each(['51277162', '0 001 107 405', '34-116A', 'A4-1234'])(
      'accepts part-number-shaped input %s',
      (value) => {
        expect(validatePinnedMode({ mode: 'PART', pinned: true, value }).valid).toBe(true);
      },
    );

    it.each(['brake pads', 'audi a4', '2015', 'oil'])(
      'rejects non-part input %s',
      (value) => {
        const r = validatePinnedMode({ mode: 'PART', pinned: true, value });
        expect(r.valid).toBe(false);
        if (!r.valid) expect(r.reason).toBe('PART_FORMAT');
      },
    );

    it('rejects input with an illegal charset even when a digit token exists', () => {
      const r = validatePinnedMode({ mode: 'PART', pinned: true, value: '51277162 @home' });
      expect(r.valid).toBe(false);
    });
  });
});

describe('vinPlateGroups', () => {
  it('splits a full VIN into WMI(3) / VDS(6) / VIS(8) groups', () => {
    const p = vinPlateGroups('WBA3B1C51EK132693');
    expect(p.groups).toEqual(['WBA', '3B1C51', 'EK132693']);
    expect(p.typedCount).toBe(17);
    expect(p.overflow).toBe(false);
  });

  it('ghost-pads a partial VIN and uppercases input', () => {
    const p = vinPlateGroups('wba3b');
    expect(p.groups).toEqual(['WBA', '3B····', '········']);
    expect(p.typedCount).toBe(5);
  });

  it('flags overflow past 17 characters without growing the groups', () => {
    const p = vinPlateGroups('WBA3B1C51EK1326931');
    expect(p.groups.join('')).toHaveLength(17);
    expect(p.typedCount).toBe(18);
    expect(p.overflow).toBe(true);
  });

  it('ignores whitespace in the typed value', () => {
    const p = vinPlateGroups(' WBA 3B1 ');
    expect(p.typedCount).toBe(6);
    expect(p.groups[0]).toBe('WBA');
  });
});
