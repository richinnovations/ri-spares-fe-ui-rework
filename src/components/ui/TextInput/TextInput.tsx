'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import classes from './TextInput.module.scss';

export interface TextInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'className'> {
  /** Visible field label (always rendered — no placeholder-as-label). */
  label: string;
  /** Error message shown below the control; also styles the border/label. */
  error?: string;
  /** Neutral helper line shown below the control when there is no error. */
  hint?: string;
  /** Trailing adornment inside the control (e.g. the password eye toggle). */
  rightSlot?: ReactNode;
  className?: string;
}

/**
 * Design-system text field (Figma "Text Input"): 48px control, outline border,
 * lg radius, md/regular text. Native input via forwardRef so forms stay
 * uncontrolled-friendly; label/description wiring is handled with useId.
 */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { label, error, hint, rightSlot, className, id: idProp, ...inputProps },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const helper = error ?? hint;
  const helperId = helper ? `${id}-helper` : undefined;

  const rootClass = [classes.root, error ? classes.hasError : '', className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={rootClass}>
      <label className={classes.label} htmlFor={id}>
        {label}
      </label>
      <div className={classes.control}>
        <input
          {...inputProps}
          ref={ref}
          id={id}
          className={classes.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={helperId}
        />
        {rightSlot && <span className={classes.rightSlot}>{rightSlot}</span>}
      </div>
      {helper && (
        <p id={helperId} className={error ? classes.errorText : classes.hintText}>
          {helper}
        </p>
      )}
    </div>
  );
});
