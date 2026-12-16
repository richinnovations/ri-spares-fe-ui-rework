'use client';

import Link from 'next/link';
import { Icon, type IconName } from '../Icon';
import classes from './NavItem.module.scss';

export interface NavItemProps {
  href: string;
  label: string;
  active?: boolean;
  leftIcon?: IconName;
  className?: string;
}

/** Navigation link with active/idle states (used in the navbar menu). */
export function NavItem({ href, label, active = false, leftIcon, className }: NavItemProps) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`${classes.root} ${active ? classes.active : ''} ${className ?? ''}`.trim()}
    >
      {leftIcon && <Icon name={leftIcon} size="sm" />}
      {label}
    </Link>
  );
}
