'use client';

import { useRef } from 'react';

/** Chevron-driven horizontal scrolling for a snap track. */
export function useSectionRow() {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCards = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    // One-viewport-ish hop feels right for card rows.
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' });
  };

  return {
    trackRef,
    scrollPrev: () => scrollByCards(-1),
    scrollNext: () => scrollByCards(1),
  };
}
