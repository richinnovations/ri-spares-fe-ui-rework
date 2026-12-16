'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Icon } from '../Icon';
import classes from './Checkbox.module.scss';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className' | 'children'> {
  /** Label rendered beside the box. ReactNode so terms text can carry links. */
  label: ReactNode;
  /** Error message shown below; also tints the box border. */
  error?: string;
  className?: string;
}

/**
 * Design-system checkbox (Figma "Checkbox"): 20px box, md radius,
 * surface-variant when unchecked, tertiary fill + white check when checked.
 * A visually-hidden native input keeps keyboard/AT behaviour intact.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, className, id: idProp, ...inputProps },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const errorId = error ? `${id}-error` : undefined;

  const rootClass = [classes.root, error ? classes.hasError : '', className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass}>
      <label className={classes.field} htmlFor={id}>
        <input
          {...inputProps}
          ref={ref}
          id={id}
          type="checkbox"
          className={classes.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
        />
        <span className={classes.box} aria-hidden="true">
          <Icon name="check" size="sm" className={classes.check} />
        </span>
        <span className={classes.label}>{label}</span>
      </label>
      {error && (
        <p id={errorId} className={classes.errorText}>
          {error}
        </p>
      )}
    </div>
  );
});
