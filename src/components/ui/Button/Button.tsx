import { Button as MantineButton, type ButtonProps as MantineButtonProps } from '@mantine/core';
import type { ButtonVariant } from '@/types/ui';
import { Icon, type IconName } from '../Icon';
import { GearLoader } from '../Loader';
import classes from './Button.module.scss';

export interface ButtonProps
  extends Omit<
    MantineButtonProps,
    'variant' | 'leftSection' | 'rightSection' | 'color' | 'loading' | 'loaderProps' | 'fullWidth'
  > {
  /** Visual style. Defaults to primary. */
  variant?: ButtonVariant;
  /** Icon rendered before the label. */
  leftIcon?: IconName;
  /** Icon rendered after the label. */
  rightIcon?: IconName;
  /** Shows the gear loader and disables the button (Mantine's own loader is dead under `unstyled`). */
  loading?: boolean;
  /** Stretch to the container width (Mantine's is style-based and dead under `unstyled`). */
  fullWidth?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  children?: React.ReactNode;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: classes.primary,
  secondary: classes.secondary,
  ghost: classes.ghost,
  icon: classes.icon,
};

/**
 * Design-system button. Wraps Mantine for behaviour (loading/disabled/a11y) but
 * renders `unstyled` so every visual comes from the SCSS module + tokens.
 */
export function Button({
  variant = 'primary',
  leftIcon,
  rightIcon,
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const composed = [
    classes.root,
    variantClass[variant],
    fullWidth ? classes.fullWidth : '',
    loading ? classes.loading : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <MantineButton
      unstyled
      className={composed}
      leftSection={
        loading ? (
          <GearLoader size="sm" decorative className={classes.btnLoader} />
        ) : leftIcon ? (
          <Icon name={leftIcon} />
        ) : undefined
      }
      rightSection={rightIcon ? <Icon name={rightIcon} /> : undefined}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {children}
    </MantineButton>
  );
}
