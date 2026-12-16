import type { Size } from '@/types/ui';
import { GearGlyph } from './GearGlyph';
import type { LoaderProps } from './GearLoader';
import classes from './Loader.module.scss';

const sizeClass: Record<Size, string> = {
  sm: classes.chatSm,
  md: classes.chatMd,
  lg: classes.chatLg,
};

/**
 * Chat bubble with bouncing typing dots and a small gear spinning on its
 * top-right corner — the "assistant is working" loader for chat surfaces
 * (popular-search ticker, vehicle assistant).
 */
export function ChatGearLoader({
  size = 'md',
  label = 'Loading',
  decorative = false,
  className,
}: LoaderProps) {
  return (
    <span
      className={`${classes.root} ${sizeClass[size]} ${className ?? ''}`.trim()}
      {...(decorative ? { 'aria-hidden': true } : { role: 'status', 'aria-label': label })}
    >
      <svg viewBox="0 0 44 40" className={classes.svg} aria-hidden="true" focusable="false">
        {/* Bubble + tail */}
        <path
          d="M10 7.25 H28 Q33.75 7.25 33.75 13 V23 Q33.75 28.75 28 28.75 H16.5 L9.5 35 L10.5 28.6 Q4.25 27.9 4.25 22 V13 Q4.25 7.25 10 7.25 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className={classes.chatBubble}
        />
        {/* Typing dots */}
        <circle cx="13" cy="18" r="2.2" fill="currentColor" className={classes.chatDot} />
        <circle cx="19" cy="18" r="2.2" fill="currentColor" className={classes.chatDot} />
        <circle cx="25" cy="18" r="2.2" fill="currentColor" className={classes.chatDot} />
        {/* Corner gear on a surface halo so it separates from the bubble edge */}
        <circle cx="36" cy="9.5" r="8.4" className={classes.chatHalo} />
        <GearGlyph cx={36} cy={9.5} r={5.6} teeth={8} className={classes.chatGear} />
      </svg>
    </span>
  );
}
