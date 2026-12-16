'use client';

// Loads the apresolver edge-gate ONNX model once when the app mounts and exposes it via
// context. The gate runs in-browser (onnxruntime-web WASM) to classify each typed query so
// the search dropdown can call the resolver smartly. If loading fails (apresolver down /
// CORS), the app degrades gracefully: `gate` stays null and search falls back to regex
// intent with no gating — nothing here should ever block the app from rendering.

import { createContext, useContext, useEffect, useState } from 'react';
import { createGate, type Gate } from '@/lib/gate';

interface GateContextValue {
  gate: Gate | null;
  ready: boolean;
  error: Error | null;
}

const GateContext = createContext<GateContextValue>({ gate: null, ready: false, error: null });

// Module-level singleton: the ~40KB model + ~394KB lexicon load once per browser session
// and survive re-mounts, React StrictMode's double-effect, and route changes.
let gatePromise: Promise<Gate> | null = null;

function loadGate(): Promise<Gate> {
  if (gatePromise) return gatePromise;
  gatePromise = (async () => {
    const assetsUrl = process.env.NEXT_PUBLIC_RESOLVER_BACKEND_URL;
    if (!assetsUrl) throw new Error('NEXT_PUBLIC_RESOLVER_BACKEND_URL is not set');
    const ort = await import('onnxruntime-web');
    return createGate({ assetsUrl, ort, wasmPaths: '/ort/', numThreads: 1 });
  })();
  // On failure, drop the cached rejection so a later mount can retry.
  gatePromise.catch(() => {
    gatePromise = null;
  });
  return gatePromise;
}

export default function GateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GateContextValue>({ gate: null, ready: false, error: null });

  useEffect(() => {
    let cancelled = false;
    loadGate()
      .then((gate) => {
        if (!cancelled) setState({ gate, ready: true, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const error = err instanceof Error ? err : new Error('gate load failed');
        // Degrade, don't crash: search works without the gate (calls on submit only).
        console.error('[gate] load failed — search will run without gating:', error);
        setState({ gate: null, ready: false, error });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <GateContext.Provider value={state}>{children}</GateContext.Provider>;
}

/** Access the loaded gate. `gate` is null until ready (or permanently, if load failed). */
export function useGate(): GateContextValue {
  return useContext(GateContext);
}
