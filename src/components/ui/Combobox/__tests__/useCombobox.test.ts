import { filterComboboxOptions, nextActiveIndex } from '../useCombobox';
import type { ComboboxOption } from '../Combobox';

const options: ComboboxOption[] = [
  { value: '1', label: 'Alfa Romeo' },
  { value: '2', label: 'Audi', description: 'Germany' },
  { value: '3', label: 'BMW' },
];

describe('filterComboboxOptions', () => {
  it('returns everything for an empty/whitespace query', () => {
    expect(filterComboboxOptions(options, '')).toHaveLength(3);
    expect(filterComboboxOptions(options, '   ')).toHaveLength(3);
  });

  it('matches label substrings case-insensitively', () => {
    expect(filterComboboxOptions(options, 'alfa').map((o) => o.value)).toEqual(['1']);
    expect(filterComboboxOptions(options, 'A').map((o) => o.value)).toEqual(['1', '2']);
  });

  it('matches description substrings too', () => {
    expect(filterComboboxOptions(options, 'germ').map((o) => o.value)).toEqual(['2']);
  });
});

describe('nextActiveIndex', () => {
  it('wraps in both directions', () => {
    expect(nextActiveIndex(2, 'ArrowDown', 3)).toBe(0);
    expect(nextActiveIndex(0, 'ArrowUp', 3)).toBe(2);
  });

  it('steps normally inside the list', () => {
    expect(nextActiveIndex(0, 'ArrowDown', 3)).toBe(1);
    expect(nextActiveIndex(2, 'ArrowUp', 3)).toBe(1);
  });

  it('Home/End jump to the edges; empty list stays inactive', () => {
    expect(nextActiveIndex(1, 'Home', 3)).toBe(0);
    expect(nextActiveIndex(1, 'End', 3)).toBe(2);
    expect(nextActiveIndex(-1, 'ArrowDown', 0)).toBe(-1);
  });

  it('from no-selection ArrowDown lands on the first option', () => {
    expect(nextActiveIndex(-1, 'ArrowDown', 3)).toBe(0);
  });
});
