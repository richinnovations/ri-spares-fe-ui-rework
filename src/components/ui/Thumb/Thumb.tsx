'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Icon, type IconName } from '../Icon';
import classes from './Thumb.module.scss';

export interface ThumbProps {
  /** Image URL; null/undefined renders the icon fallback. */
  src?: string | null;
  alt?: string;
  /** Icon shown while there is no usable image (missing src or load error). */
  fallbackIcon?: IconName;
  /** Square box edge in px. Omit to let the caller's className control sizing. */
  size?: number;
  /** Fallback icon size (sm 14 / md 16 / lg 24). Defaults to sm. */
  iconSize?: 'sm' | 'md' | 'lg';
  radius?: 'base' | 'lg';
  className?: string;
  /** Notified when the image fails to load (after the icon fallback kicks in),
   *  so wrappers like PartThumb can swap in an alternative source. */
  onError?: () => void;
}

/**
 * Small square image-with-fallback (vehicle/part/category thumbnails).
 * Renders the image when `src` is set and loads; otherwise the fallback icon —
 * so a backend null and a broken URL degrade to the exact same look.
 */
export function Thumb({
  src,
  alt = '',
  fallbackIcon = 'car',
  size,
  iconSize = 'sm',
  radius = 'base',
  className,
  onError,
}: ThumbProps) {
  const [failed, setFailed] = useState(false);
  const showImage = !!src && !failed;

  return (
    <span
      className={`${classes.root} ${radius === 'lg' ? classes.radiusLg : ''} ${className ?? ''}`.trim()}
      style={size != null ? { width: size, height: size } : undefined}
      aria-hidden={alt === ''}
    >
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={`${size ?? 100}px`}
          unoptimized
          className={classes.img}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
        />
      ) : (
        <Icon name={fallbackIcon} size={iconSize} title={alt || undefined} />
      )}
    </span>
  );
}
