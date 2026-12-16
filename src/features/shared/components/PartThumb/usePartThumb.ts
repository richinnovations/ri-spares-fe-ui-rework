'use client';

// Source-selection logic for PartThumb. Chain: the product's own image ->
// category image from apresolver (by generic article id, else by part name)
// -> icon fallback (rendered by Thumb when displaySrc is null). Each source
// is abandoned on load error, so a stale/broken URL degrades to the next
// tier instead of a blank box.

import { useCallback, useState } from 'react';
import { usePartImage } from '../../hooks/usePartImage';

export interface UsePartThumbArgs {
  /** The product's own image URL, if it has one. */
  src?: string | null;
  genericArticleId?: number | null;
  partName?: string | null;
  /** 'card' prefers the 800px asset; 'thumb' (default) the 160px one. */
  variant?: 'thumb' | 'card';
}

export function usePartThumb({ src, genericArticleId, partName, variant = 'thumb' }: UsePartThumbArgs) {
  const [srcFailed, setSrcFailed] = useState(false);
  const [lookupFailed, setLookupFailed] = useState(false);

  const useOwnImage = !!src && !srcFailed;
  const { data } = usePartImage({
    genericArticleId,
    partName,
    enabled: !useOwnImage && !lookupFailed,
  });
  const lookupUrl =
    variant === 'card'
      ? (data?.image_url ?? data?.thumb_url ?? null)
      : (data?.thumb_url ?? data?.image_url ?? null);

  const displaySrc = useOwnImage ? (src ?? null) : lookupFailed ? null : lookupUrl;

  const handleError = useCallback(() => {
    if (useOwnImage) {
      setSrcFailed(true); // fall through to the category lookup
    } else {
      setLookupFailed(true); // category asset broken too -> icon fallback
    }
  }, [useOwnImage]);

  return { displaySrc, handleError };
}
