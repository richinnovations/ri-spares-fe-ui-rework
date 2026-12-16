'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useDebouncedValue } from '@mantine/hooks';
import { SEARCH_MODES, type SearchModeId } from '@/features/shared/config/searchModes';
import { useCloudinaryUpload } from '@/hooks/useCloudinaryUpload';
import { useSearchSuggestions } from './useSearchSuggestions';
import { useIntentDetection } from './useIntentDetection';
import { useVoiceInput } from './useVoiceInput';
import { useGateDecision } from './useGateDecision';
import { useResolveVehicle, useResolveByVin, usePartLookup } from './useResolver';
import { isValidVIN, isPartNumberLike, hasPartNumberToken } from '@/features/search/utils/intentAnalyzer';
import {
  validatePinnedMode,
  vinPlateGroups,
  type ModeValidationFailure,
} from '@/features/search/utils/modeValidation';
import { deriveCallPolicy } from '@/features/search/utils/searchContext';
import { buildGateFeedback } from '@/features/search/utils/gateFeedback';
import type { DropdownState, GateFeedback, VehicleContext } from '@/features/search/types/dropdown.types';
import type { DropdownOption } from '@/components/ui';

/** Search types offered by the right-side dropdown. */
export const SEARCH_TYPE_OPTIONS: DropdownOption[] = [
  { value: 'SEMANTIC', label: 'Smart Search', leftIcon: 'search' },
  { value: 'PART', label: 'Part Number', leftIcon: 'barcode' },
  { value: 'VIN', label: 'VIN Number', leftIcon: 'car' },
  { value: 'BULK', label: 'Bulk Upload', leftIcon: 'upload' },
];

const IMAGE_RE = /\.(jpe?g|png|gif|webp|bmp|svg)$/i;

interface BuildUrlOptions {
  uploadedUrl?: string;
  vc?: VehicleContext | Record<string, unknown>;
}

/**
 * Orchestrates the hero search experience. Mode-first routing: typing free text keeps the
 * user in Smart Search (SEMANTIC); a regex-detected VIN or part-number format auto-switches
 * to VIN/PART mode, where routing is purely regex-driven and the in-browser ONNX gate never
 * runs. Only in SEMANTIC does the gate (useGateDecision) classify the query: PASS/soft
 * decisions call /parse-query live, a hard BLOCK suppresses live calls (Enter still
 * searches), and its lexicon hits power the validation strip (gateFeedback → GateFeedbackBar)
 * telling the user whether a valid make/model/part was recognized. If the gate isn't loaded
 * (apresolver down), SEMANTIC degrades to text suggestions + submit-only. The dropdown
 * content is a state machine (dropdownState) rendered by SmartDropdown.
 */
export function useHeroSearch() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [mode, setMode] = useState<SearchModeId>('SEMANTIC');
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  // Set only by a blocked submit attempt (hybrid validation: neutral while
  // typing, hard block on Enter/Search); cleared by any value/mode change.
  const [submitBlocked, setSubmitBlocked] = useState<ModeValidationFailure | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bulkInputRef = useRef<HTMLInputElement | null>(null);

  const [debounced] = useDebouncedValue(value, 150);
  const detected = useIntentDetection(value);
  const { suggestions, loading: suggestionsLoading } = useSearchSuggestions(value, mode);
  const upload = useCloudinaryUpload();

  const vinValid = useMemo(() => isValidVIN(value), [value]);

  // The gate (ONNX inference) is a Smart-Search-only concern — VIN/PART/BULK modes route by
  // regex. INVALID_MULTIPLE_VIN never flips `mode`, so it needs an explicit guard here.
  const gateEnabled = mode === 'SEMANTIC' && detected !== 'INVALID_MULTIPLE_VIN';
  const { data: decision } = useGateDecision(debounced, gateEnabled);

  // Mode-first call policy: which backend context the query maps to and which live resolver
  // call (if any) fires. Pure — see the truth table in searchContext.ts.
  const policy = useMemo(
    () =>
      deriveCallPolicy({
        hasValue: !!value.trim(),
        mode,
        vinValid,
        // Loose envelope (pinned-PART lookups) OR strict token match (auto-detected PART
        // for queries the envelope rejects, e.g. commas) — keeps mode and live call in sync.
        partLike: isPartNumberLike(debounced) || hasPartNumberToken(debounced),
        multiVin: detected === 'INVALID_MULTIPLE_VIN',
        // Belt & braces: a cached decision must never leak into VIN/PART routing.
        decision: gateEnabled ? (decision ?? null) : null,
      }),
    [value, mode, vinValid, debounced, detected, decision, gateEnabled],
  );
  const { context } = policy;

  const vinQuery = useResolveByVin(value, policy.live === 'vin');
  const vehicleQuery = useResolveVehicle(debounced, policy.live === 'vehicle');
  const partQuery = usePartLookup(debounced, policy.live === 'part');

  // Smart-Search validation strip: instant boolean lexicon hits from the gate, upgraded to
  // NAMED entities + the resolver's follow-up message once /parse-query responds.
  const gateFeedback = useMemo<GateFeedback | null>(
    () =>
      gateEnabled && value.trim()
        ? buildGateFeedback(decision ?? null, policy.live === 'vehicle' ? vehicleQuery.data : undefined)
        : null,
    [gateEnabled, value, decision, policy.live, vehicleQuery.data],
  );

  const handleVoiceResult = useCallback((text: string) => {
    setValue(text);
    setFocused(true);
  }, []);
  const voice = useVoiceInput(handleVoiceResult);

  // Auto-apply the detected mode while the user hasn't pinned a manual choice.
  useEffect(() => {
    if (pinned || detected === 'INVALID_MULTIPLE_VIN') return;
    setMode(detected);
  }, [detected, pinned]);

  // Clearing the field resumes auto-detection.
  useEffect(() => {
    if (!value.trim()) setPinned(false);
  }, [value]);

  // Editing gives the user a clean slate (hybrid timing) — event-driven so
  // the reset happens with the keystroke, not a cascading effect render.
  const onValueChange = useCallback((next: string) => {
    setSubmitBlocked(null);
    setValue(next);
  }, []);

  // Close the dropdown on outside click.
  useEffect(() => {
    if (!focused) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [focused]);

  const buildUrl = useCallback(
    (query: string, opts?: BuildUrlOptions) => {
      const params = new URLSearchParams({ q: query || 'image_search', mode: SEARCH_MODES[mode].id });
      if (opts?.uploadedUrl) {
        const isImage = IMAGE_RE.test(opts.uploadedUrl) || opts.uploadedUrl.includes('/image/upload/');
        params.set(isImage ? 'img' : 'doc', opts.uploadedUrl);
      }
      if (opts?.vc) params.set('vc', encodeURIComponent(JSON.stringify(opts.vc)));
      return `/search?${params.toString()}`;
    },
    [mode],
  );

  const submit = useCallback(
    (query?: string) => {
      const q = (query ?? value).trim();
      if (!q) return;
      // A pinned VIN/PART mode must not navigate with mismatched input —
      // block here (every entry point funnels through submit).
      const validation = validatePinnedMode({ mode, pinned, value: q });
      if (!validation.valid) {
        setSubmitBlocked(validation);
        setFocused(true);
        return;
      }
      setSubmitBlocked(null);
      setFocused(false);
      router.push(buildUrl(q));
    },
    [value, mode, pinned, buildUrl, router],
  );

  const selectMode = useCallback((next: string) => {
    setMode(next as SearchModeId);
    setPinned(true);
    setSubmitBlocked(null); // a new mode gets a fresh validation slate
    // Bulk upload is an action, not a typed query — open the file picker straight away.
    if (next === 'BULK') bulkInputRef.current?.click();
  }, []);

  // Hand the chosen spreadsheet to the existing bulk-review flow (page.tsx listens).
  const handleBulkFile = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) window.dispatchEvent(new CustomEvent('bulk-upload-start', { detail: file }));
  }, []);

  const toggleQuickMode = useCallback((next: SearchModeId) => {
    setMode((current) => (current === next ? 'SEMANTIC' : next));
    setPinned(true);
    setSubmitBlocked(null); // a new mode gets a fresh validation slate
  }, []);

  const openFilePicker = useCallback(() => fileInputRef.current?.click(), []);

  const handleFile = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;
      const url = await upload.uploadFile(file);
      if (url) router.push(buildUrl(value.trim(), { uploadedUrl: url }));
    },
    [upload, router, buildUrl, value],
  );

  const pickSuggestion = useCallback(
    (suggestion: string) => {
      setValue(suggestion);
      submit(suggestion);
    },
    [submit],
  );

  // A resolved vehicle was chosen — carry its context to the results page via `vc`.
  const pickVehicle = useCallback(
    (vehicleContext: VehicleContext, label: string) => {
      setFocused(false);
      router.push(buildUrl(label || value.trim(), { vc: vehicleContext }));
    },
    [router, buildUrl, value],
  );

  const dropdownState: DropdownState = useMemo(() => {
    if (!value.trim()) return { kind: 'empty' };
    if (context === 'blocked') return { kind: 'blocked' };

    if (context === 'vin') {
      if (vinQuery.isFetching) return { kind: 'loading' };
      const sug = vinQuery.data?.result?.suggestions ?? [];
      if (sug.length) return { kind: 'vinVariants', suggestions: sug, message: vinQuery.data?.result?.resolution?.message };
      return { kind: 'suggestions', suggestions, loading: suggestionsLoading };
    }

    if (context === 'part') {
      if (partQuery.isFetching) return { kind: 'loading' };
      const parts = partQuery.data?.parts ?? [];
      if (parts.length) return { kind: 'part', parts, displayText: partQuery.data?.searched?.displayText };
      return { kind: 'suggestions', suggestions, loading: suggestionsLoading };
    }

    // vehicle (or gate-not-loaded fallback → text suggestions)
    if (vehicleQuery.isFetching) return { kind: 'loading' };
    const data = vehicleQuery.data;
    if (data) {
      if (data.status === 'SELECT_VARIANT') return { kind: 'vehicleCandidates', candidates: data.candidates, message: data.message };
      if (data.status === 'SUCCESS') return { kind: 'vehicleSuccess', vehicle: data.vehicle, message: data.message };
      if (data.status === 'INCOMPLETE') return { kind: 'incomplete', message: data.message, missing: data.missing, candidates: data.candidates };
    }
    return { kind: 'suggestions', suggestions, loading: suggestionsLoading };
  }, [value, context, vinQuery.isFetching, vinQuery.data, partQuery.isFetching, partQuery.data, vehicleQuery.isFetching, vehicleQuery.data, suggestions, suggestionsLoading]);

  const open = focused && value.trim().length > 0;

  // Plate-hint model: only rendered for an explicitly chosen VIN mode.
  const plate = useMemo(
    () => (mode === 'VIN' && pinned ? vinPlateGroups(value) : null),
    [mode, pinned, value],
  );

  return {
    value,
    onValueChange,
    onFocus: () => setFocused(true),
    mode,
    pinned,
    submitBlocked,
    plate,
    selectMode,
    toggleQuickMode,
    modeOptions: SEARCH_TYPE_OPTIONS,
    open,
    dropdownState,
    gateFeedback,
    voice,
    containerRef,
    fileInputRef,
    bulkInputRef,
    openFilePicker,
    handleFile,
    handleBulkFile,
    uploadState: upload.state,
    submit,
    pickSuggestion,
    pickVehicle,
  };
}
