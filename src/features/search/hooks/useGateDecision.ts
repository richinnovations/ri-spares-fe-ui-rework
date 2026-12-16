'use client';

// Runs the in-browser gate over a (debounced) query and caches the decision. The gate is
// a Smart-Search-only concern: callers pass `enabled: false` in VIN/PART/BULK modes so no
// ONNX inference runs there (routing is regex-driven). Returns `null` when the gate isn't
// loaded (apresolver down) — callers then degrade to suggestions + submit-only. Gate
// inference is cheap and deterministic per query, so cache it forever.

import { useQuery } from '@tanstack/react-query';
import { useGate } from '@/providers/GateProvider';
import { qk } from '@/lib/api/queryKeys';
import type { GateDecision } from '@/lib/gate';

export function useGateDecision(value: string, enabled: boolean) {
  const { gate } = useGate();
  const trimmed = value.trim();

  return useQuery<GateDecision | null>({
    queryKey: qk.resolver.gate(trimmed),
    queryFn: () => (gate ? gate.decide(trimmed) : Promise.resolve(null)),
    enabled: enabled && !!gate && trimmed.length > 0,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
