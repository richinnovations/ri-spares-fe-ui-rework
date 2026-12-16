'use client';

// The one part-image surface for the app (search cards, product gallery
// fallback, cart rows, order line items). Guarantees the image slot is never
// blank: own image -> category image (exact generic article, else assembly
// group, else generic 'parts' image — resolved server-side) -> box icon.

import { Thumb, type ThumbProps } from '@/components/ui';
import { usePartThumb, type UsePartThumbArgs } from './usePartThumb';

export interface PartThumbProps
  extends UsePartThumbArgs,
    Pick<ThumbProps, 'alt' | 'size' | 'iconSize' | 'radius' | 'className'> {}

export function PartThumb({
  src,
  genericArticleId,
  partName,
  variant,
  alt = '',
  size,
  iconSize,
  radius,
  className,
}: PartThumbProps) {
  const { displaySrc, handleError } = usePartThumb({ src, genericArticleId, partName, variant });

  return (
    <Thumb
      // Remount when the source tier changes so Thumb's internal error state resets.
      key={displaySrc ?? 'fallback'}
      src={displaySrc}
      alt={alt}
      fallbackIcon="box"
      size={size}
      iconSize={iconSize}
      radius={radius}
      className={className}
      onError={handleError}
    />
  );
}
