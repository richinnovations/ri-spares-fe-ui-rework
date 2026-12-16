'use client';

// State machine behind the hero's live-chat-style popular-searches ticker.
//
// The loop starts immediately from the curated fallback list so the ticker is
// visible from first paint; when the API responds, the new queries are written
// into a ref that the tick reads — never an effect dependency — so arriving
// data swaps the source list without restarting the running feed.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useReducedMotion } from '@mantine/hooks';
import { qk } from '@/lib/api/queryKeys';
import { searchService } from '@/features/search/services/searchService';
import { DEFAULT_POPULAR_SEARCHES } from '@/features/search/config/popularSearches';

export type PopularSearchTickerVariant = 'feed' | 'compact';

export interface TickerFeedItem {
  id: number;
  text: string;
  exiting?: boolean;
}

const FETCH_LIMIT = 10;
/** Interval between new "messages" arriving. */
export const TICK_MS = 3200;
/** How long the typing-dots beat plays before the message lands (feed variant). */
export const TYPING_MS = 450;
/** Must outlast the item-out animation in the SCSS module. */
export const EXIT_MS = 320;
/** Reduced motion: slower cadence — the whole visible window swaps per tick. */
export const REDUCED_TICK_MS = 6000;

export interface UsePopularSearchTickerOptions {
  /** While true the rotation holds (e.g. the search panel covers the ticker). */
  hidden?: boolean;
  /** 'feed' = 3-row chat feed with typing beat; 'compact' = single crossfading chip. */
  variant?: PopularSearchTickerVariant;
}

export function usePopularSearchTicker({
  hidden = false,
  variant = 'feed',
}: UsePopularSearchTickerOptions = {}) {
  const maxVisible = variant === 'compact' ? 1 : 3;
  // The first window is seeded synchronously from the fallback (lazy initializer,
  // not an effect) so the ticker paints content on the very first render.
  const [feed, setFeed] = useState<TickerFeedItem[]>(() =>
    DEFAULT_POPULAR_SEARCHES.slice(0, maxVisible).map((text, index) => ({ id: index, text })),
  );
  const [incoming, setIncoming] = useState(false);
  const queriesRef = useRef<readonly string[]>(DEFAULT_POPULAR_SEARCHES);
  // Mirror of `feed` so timers can dedup against what's on screen without
  // mutating refs inside a state updater (StrictMode double-invokes those).
  const feedRef = useRef<TickerFeedItem[]>([]);
  const nextIndexRef = useRef(maxVisible);
  const nextIdRef = useRef(maxVisible);
  const pausedRef = useRef(false);
  const hiddenRef = useRef(hidden);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    hiddenRef.current = hidden;
  }, [hidden]);

  useEffect(() => {
    feedRef.current = feed;
  }, [feed]);

  const { data } = useQuery({
    queryKey: qk.search.popular(FETCH_LIMIT),
    queryFn: () => searchService.getPopularSearches(FETCH_LIMIT),
    staleTime: Infinity,
    retry: 1,
    // The ticker is a garnish, never an error surface.
    meta: { suppressGlobalError: true },
  });

  // Silent source swap: subsequent ticks draw from the API list.
  useEffect(() => {
    if (data?.length) queriesRef.current = data;
  }, [data]);

  // Reduced motion: no glide, collapse, or typing beat — but the content still
  // cycles. The whole visible window swaps at a slower cadence and the SCSS
  // renders it as a pure crossfade.
  useEffect(() => {
    if (!reducedMotion) return;

    const setWindow = () => {
      const queries = queriesRef.current;
      const items: TickerFeedItem[] = [];
      for (let i = 0; i < Math.min(maxVisible, queries.length); i += 1) {
        items.push({
          id: nextIdRef.current++,
          text: queries[nextIndexRef.current++ % queries.length],
        });
      }
      setFeed(items);
    };

    // The current window (initial seed or wherever the loop left off) stays on
    // screen; the interval swaps whole windows from here on.
    const interval = setInterval(() => {
      if (pausedRef.current || hiddenRef.current) return;
      setWindow();
    }, REDUCED_TICK_MS);
    return () => clearInterval(interval);
  }, [reducedMotion, maxVisible]);

  useEffect(() => {
    if (reducedMotion) return;

    let typingTimer: ReturnType<typeof setTimeout> | undefined;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;

    const push = () => {
      const queries = queriesRef.current;
      // Skip queries already on screen — the fallback and API lists share
      // vocabulary, so the crossover tick could otherwise show a duplicate pill.
      const visible = new Set(feedRef.current.map((item) => item.text));
      let text: string | undefined;
      for (let attempt = 0; attempt < queries.length; attempt += 1) {
        const candidate = queries[nextIndexRef.current % queries.length];
        nextIndexRef.current += 1;
        if (!visible.has(candidate)) {
          text = candidate;
          break;
        }
      }
      if (text === undefined) return; // every query is already visible
      const id = nextIdRef.current++;
      setFeed((prev) => {
        const next = [...prev, { id, text }];
        if (next.length <= maxVisible) return next;
        return [{ ...next[0], exiting: true }, ...next.slice(1)];
      });
      exitTimer = setTimeout(() => {
        setFeed((prev) => prev.filter((item) => !item.exiting));
      }, EXIT_MS);
    };

    // The initial window comes from the state initializer (CSS :nth-child stagger
    // cascades it in); the loop only appends from here.
    const interval = setInterval(() => {
      // Hold the feed still while the user hovers/focuses (about to click) or the panel covers it.
      if (pausedRef.current || hiddenRef.current) return;
      if (variant === 'compact') {
        push();
        return;
      }
      // Two-beat arrival: typing dots first, then the message lands.
      setIncoming(true);
      typingTimer = setTimeout(() => {
        setIncoming(false);
        push();
      }, TYPING_MS);
    }, TICK_MS);

    return () => {
      clearInterval(interval);
      clearTimeout(typingTimer);
      clearTimeout(exitTimer);
      setIncoming(false);
    };
  }, [reducedMotion, maxVisible, variant]);

  const pause = useCallback(() => {
    pausedRef.current = true;
  }, []);
  const resume = useCallback(() => {
    pausedRef.current = false;
  }, []);

  return { feed, incoming, reducedMotion, pause, resume };
}
