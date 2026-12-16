'use client';

import Image from 'next/image';
import { ChatGearLoader } from '@/components/ui';
import {
  usePopularSearchTicker,
  type PopularSearchTickerVariant,
} from '@/features/search/hooks/usePopularSearchTicker';
import classes from './PopularSearchTicker.module.scss';

export interface PopularSearchTickerProps {
  /** Called with the query text when a feed item is clicked. */
  onPick: (text: string) => void;
  /** Fades the ticker out (e.g. while the search panel is open). */
  hidden?: boolean;
  /** 'feed' = 3-row chat feed (≥640px hero band); 'compact' = single chip row (phones). */
  variant?: PopularSearchTickerVariant;
}

/**
 * Live-chat-style ticker of popular searches. Queries loop like an incoming chat
 * feed: a typing beat plays, then a new one lands at the bottom while the topmost
 * dissolves out. Always renders — the hook falls back to a curated list while the
 * popular-searches call is pending, empty, or failing.
 */
export function PopularSearchTicker({
  onPick,
  hidden = false,
  variant = 'feed',
}: PopularSearchTickerProps) {
  const { feed, incoming, pause, resume } = usePopularSearchTicker({ hidden, variant });

  const rootClass = [
    classes.root,
    variant === 'compact' ? classes.rootCompact : classes.rootFeed,
    hidden ? classes.rootHidden : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Brand-gear avatar: the wordmark's gear sits in the left square of the artwork,
  // so a circular crop (object-position: left) shows just the gear — no extra asset.
  const header = (
    <div className={classes.header}>
      <span className={classes.avatar}>
        <Image
          src="/logo.png"
          alt=""
          width={22}
          height={22}
          className={classes.avatarImg}
          // Same reasoning as the navbar: keep the transparent PNG's alpha exact.
          unoptimized
        />
      </span>
      <span className={classes.headerLabel}>
        {variant === 'compact' ? 'Popular' : 'Popular searches'}
      </span>
      <span className={classes.pulse} aria-hidden="true" />
    </div>
  );

  return (
    <div className={rootClass} aria-hidden={hidden}>
      {/* Compact keeps the caption inline before the chip; the feed pins it below the
          rows so the anchor point never moves while messages churn above it. */}
      {variant === 'compact' && header}
      <ul
        className={classes.feed}
        onMouseEnter={pause}
        onMouseLeave={resume}
        onFocusCapture={pause}
        onBlurCapture={resume}
      >
        {feed.map((item) => (
          <li
            key={item.id}
            className={`${classes.item} ${item.exiting ? classes.itemExiting : ''}`.trim()}
          >
            <button
              type="button"
              className={classes.itemBtn}
              onClick={() => onPick(item.text)}
              tabIndex={hidden ? -1 : 0}
            >
              {item.text}
            </button>
          </li>
        ))}
        {incoming && (
          <li className={classes.item} aria-hidden="true">
            <ChatGearLoader size="sm" decorative className={classes.typingLoader} />
          </li>
        )}
      </ul>
      {variant === 'feed' && header}
    </div>
  );
}
