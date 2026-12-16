'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';

interface UseSearchBarOptions {
  defaultValue?: string;
  onSearch?: (value: string) => void;
}

/** Encapsulates the SearchBar's controlled value and submit handling. */
export function useSearchBar({ defaultValue = '', onSearch }: UseSearchBarOptions) {
  const [value, setValue] = useState(defaultValue);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch?.(value.trim());
  };

  const clear = () => setValue('');

  return { value, handleChange, handleSubmit, clear };
}
