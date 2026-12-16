import type { Size, Tone } from '@/types/ui';
import { Icon, type IconName } from '../Icon';
import classes from './Tag.module.scss';

export interface TagProps {
  /** Text content of the tag. */
  label: string;
  /** Semantic colour intent. Defaults to neutral. */
  tone?: Tone;
  /** sm (default) or md padding/size. */
  size?: Extract<Size, 'sm' | 'md'>;
  /** Optional leading icon. */
  leftIcon?: IconName;
  className?: string;
}

const toneClass: Record<Tone, string> = {
  neutral: classes.neutral,
  primary: classes.primary,
  info: classes.info,
  success: classes.success,
  warning: classes.warning,
  error: classes.error,
};

const sizeClass: Record<'sm' | 'md', string> = {
  sm: classes.sm,
  md: classes.md,
};

/** Static, non-interactive label/status pill. For selectable chips use `Chip`. */
export function Tag({ label, tone = 'neutral', size = 'sm', leftIcon, className }: TagProps) {
  return (
    <span className={`${classes.root} ${toneClass[tone]} ${sizeClass[size]} ${className ?? ''}`.trim()}>
      {leftIcon && <Icon name={leftIcon} size="sm" />}
      {label}
    </span>
  );
}
