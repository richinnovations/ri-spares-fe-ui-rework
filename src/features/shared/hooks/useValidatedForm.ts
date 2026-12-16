// src/features/shared/hooks/useValidatedForm.ts
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { validateForm, type Rule } from '@/features/shared/validation/rules';

export type SubmitResult<K extends string> =
  | void
  | { error?: string; fieldErrors?: Partial<Record<K, string>> };

/**
 * Validation layer for uncontrolled forms. Values are read from FormData on
 * submit, so nothing typed before hydration is lost. `onValid` owns every side
 * effect (service call, dispatch, redirect) and may throw or return an error.
 */
export function useValidatedForm<K extends string>(
  rules: Record<K, Rule[]>,
  onValid: (values: Record<K, string>) => Promise<SubmitResult<K>>,
) {
  const formRef = useRef<HTMLFormElement>(null);
  const attempted = useRef(false);
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Native validation stays on until hydration, then hands over to ours so the
  // user sees one set of messages rather than two.
  useEffect(() => {
    formRef.current?.setAttribute('novalidate', '');
  }, []);

  const read = useCallback((form: HTMLFormElement) => {
    const values: Record<string, string> = {};
    for (const [key, value] of new FormData(form).entries()) {
      values[key] = typeof value === 'string' ? value : '';
    }
    return values;
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    attempted.current = true;
    setError(null);

    const values = read(form);
    const found = validateForm(values, rules);

    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = Object.keys(found)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const result = await onValid(values as Record<K, string>);
      if (result?.fieldErrors) setErrors(result.fieldErrors);
      if (result?.error) setError(result.error);
    } finally {
      setLoading(false);
    }
  };

  // Live re-validation, but only after a failed submit — correcting someone's
  // email while they're still halfway through typing it is hostile.
  const handleChange = (e: React.FormEvent<HTMLFormElement>) => {
    if (!attempted.current) return;
    setErrors(validateForm(read(e.currentTarget), rules));
  };

  return { formRef, handleSubmit, handleChange, errors, error, loading, setError };
}