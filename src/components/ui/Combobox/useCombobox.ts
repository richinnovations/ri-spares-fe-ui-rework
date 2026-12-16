'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComboboxOption } from './Combobox';

/** Case-insensitive substring filter over label + description. Pure, unit-testable. */
export function filterComboboxOptions(options: ComboboxOption[], query: string): ComboboxOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter(
    (option) =>
      option.label.toLowerCase().includes(q) || (option.description?.toLowerCase().includes(q) ?? false),
  );
}

/** Keyboard navigation reducer for the active option index. Pure, unit-testable. */
export function nextActiveIndex(current: number, key: 'ArrowDown' | 'ArrowUp' | 'Home' | 'End', count: number): number {
  if (count === 0) return -1;
  switch (key) {
    case 'ArrowDown':
      return current >= count - 1 ? 0 : current + 1;
    case 'ArrowUp':
      return current <= 0 ? count - 1 : current - 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
  }
}

interface UseComboboxArgs {
  options: ComboboxOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  disabled: boolean;
}

/** Full open/filter/keyboard state machine for the ARIA 1.2 combobox pattern. */
export function useCombobox({ options, value, onChange, disabled }: UseComboboxArgs) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listId = useId();

  const selected = useMemo(() => options.find((option) => option.value === value) ?? null, [options, value]);
  const filtered = useMemo(() => filterComboboxOptions(options, query), [options, query]);
  const activeOption = activeIndex >= 0 ? filtered[activeIndex] : undefined;
  const activeOptionId = activeOption ? `${listId}-${activeOption.value}` : undefined;

  // Closed: input mirrors the selection. Open: input is the filter query.
  const inputValue = open ? query : (selected?.label ?? '');

  const openList = useCallback(() => {
    if (disabled) return;
    setQuery('');
    setActiveIndex(-1);
    setOpen(true);
  }, [disabled]);

  const closeList = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
  }, []);

  const commit = useCallback(
    (option: ComboboxOption) => {
      onChange(option.value);
      closeList();
      inputRef.current?.blur();
    },
    [onChange, closeList],
  );

  const onInputChange = useCallback(
    (next: string) => {
      if (!open) setOpen(true);
      setQuery(next);
      setActiveIndex(next.trim() ? 0 : -1);
    },
    [open],
  );

  const onInputKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        if (!open) {
          openList();
          return;
        }
        setActiveIndex((current) => nextActiveIndex(current, event.key as 'ArrowDown' | 'ArrowUp' | 'Home' | 'End', filtered.length));
        return;
      }
      if (event.key === 'Enter') {
        if (open && activeOption) {
          event.preventDefault();
          commit(activeOption);
        }
        return;
      }
      if (event.key === 'Escape') {
        if (open) {
          event.preventDefault();
          closeList();
        }
        return;
      }
      if (event.key === 'Tab') closeList();
    },
    [open, filtered.length, activeOption, openList, closeList, commit],
  );

  const onClear = useCallback(() => {
    onChange(null);
    closeList();
    inputRef.current?.focus();
  }, [onChange, closeList]);

  // Click-outside closes without committing.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) closeList();
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open, closeList]);

  // Keep the active option in view while arrowing through a scrolled list.
  useEffect(() => {
    if (!open || !activeOptionId) return;
    document.getElementById(activeOptionId)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeOptionId]);

  return {
    open,
    inputValue,
    filtered,
    selected,
    activeIndex,
    activeOptionId,
    listId,
    rootRef,
    inputRef,
    openList,
    closeList,
    commit,
    onInputChange,
    onInputKeyDown,
    onClear,
    optionId: (option: ComboboxOption) => `${listId}-${option.value}`,
  };
}
