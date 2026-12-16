// src/features/auth/customer/components/ForgotPasswordForm.tsx
'use client';

import { Alert, Button, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useForgotPasswordForm } from '../hooks/useForgotPasswordForm';
import classes from '../../components/authForm.module.scss';

const text = UI_TEXT.auth.forgotPassword;

export function ForgotPasswordForm() {
  const form = useForgotPasswordForm();

  // After a successful request, replace the form with a confirmation.
  if (form.sent) {
    return (
      <Alert tone="success">
        {form.sentMessage || text.sentFallback}
      </Alert>
    );
  }

  return (
    <form
      ref={form.formRef}
      className={classes.form}
      onSubmit={form.handleSubmit}
      onChange={form.handleChange}
    >
      {form.error && <Alert tone="error">{form.error}</Alert>}
      <TextInput
        label={text.emailLabel}
        name="email"
        type="email"
        autoComplete="email"
        required
        error={form.errors.email}
      />
      <Button type="submit" fullWidth loading={form.loading} className={classes.submit}>
        {text.submitButton}
      </Button>
    </form>
  );
}