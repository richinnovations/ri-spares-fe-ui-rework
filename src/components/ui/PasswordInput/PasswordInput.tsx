'use client';

import { forwardRef } from 'react';
import { Icon } from '../Icon';
import { TextInput, type TextInputProps } from '../TextInput';
import { usePasswordInput } from './usePasswordInput';
import classes from './PasswordInput.module.scss';

export type PasswordInputProps = Omit<TextInputProps, 'type' | 'rightSlot'>;

/**
 * TextInput specialised for passwords: adds the show/hide eye toggle.
 * All field styling comes from TextInput; this only owns the toggle.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const { visible, toggle } = usePasswordInput();

    return (
      <TextInput
        {...props}
        ref={ref}
        type={visible ? 'text' : 'password'}
        rightSlot={
          <button
            type="button"
            className={classes.toggle}
            onClick={toggle}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            <Icon name={visible ? 'eyeSlash' : 'eye'} size="sm" />
          </button>
        }
      />
    );
  },
);
