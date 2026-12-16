'use client';

import { useCallback, useState } from 'react';

/** Visibility state for the password field's eye toggle. */
export function usePasswordInput() {
  const [visible, setVisible] = useState(false);
  const toggle = useCallback(() => setVisible((v) => !v), []);
  return { visible, toggle };
}
