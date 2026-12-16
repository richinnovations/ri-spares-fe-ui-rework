'use client';

import { useState, useMemo } from 'react';

export function useDateRange(defaultDays = 30) {
  const [to, setTo] = useState<Date>(() => new Date());
  const [from, setFrom] = useState<Date>(
    () => new Date(Date.now() - defaultDays * 24 * 60 * 60 * 1000),
  );

  const range = useMemo(
    () => ({ from: from.toISOString(), to: to.toISOString() }),
    [from, to],
  );

  return { from, to, setFrom, setTo, range };
}
