// src/features/auth/customer/components/ResetPasswordForm.tsx
'use client';

import { Alert, Button, PasswordInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useResetPasswordForm } from '../hooks/useResetPasswordForm';
import classes from '../../components/authForm.module.scss';

const text = UI_TEXT.auth.resetPassword;

export function ResetPasswordForm() {
  const form = useResetPasswordForm();

  if (form.done) {
    return <Alert tone="success">{text.doneMessage}</Alert>;
  }

  // Missing token → the link is malformed; don't show the form at all.
  if (!form.token) {
    return <Alert tone="error">{text.invalidLink}</Alert>;
  }

  return (
    <form
      ref={form.formRef}
      className={classes.form}
      onSubmit={form.handleSubmit}
      onChange={form.handleChange}
    >
      {form.error && <Alert tone="error">{form.error}</Alert>}
      <PasswordInput
        label={text.newPasswordLabel}
        name="newPassword"
        autoComplete="new-password"
        required
        error={form.errors.newPassword}
      />
      <PasswordInput
        label={text.confirmPasswordLabel}
        name="confirmPassword"
        autoComplete="new-password"
        required
        error={form.errors.confirmPassword}
      />
      <Button type="submit" fullWidth loading={form.loading} className={classes.submit}>
        {text.submitButton}
      </Button>
    </form>
  );
}