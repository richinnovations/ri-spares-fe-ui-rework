'use client';

import { Alert, Button, PasswordInput, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useAdminLoginForm } from '../hooks/useAdminLoginForm';
import classes from '../../components/authForm.module.scss';

const text = UI_TEXT.auth.adminLogin;

export function AdminLoginForm() {
  const form = useAdminLoginForm();

  return (
    <form ref={form.formRef} className={classes.form} onSubmit={form.handleSubmit} onChange={form.handleChange}>
      {form.error && <Alert tone="error">{form.error}</Alert>}
      <TextInput
        label={text.emailLabel}
        name="email"
        type="email"
        autoComplete="username"
        required
        error={form.errors.email}
      />
      <PasswordInput
        label={text.passwordLabel}
        name="password"
        autoComplete="current-password"
        required
        error={form.errors.password}
      />
      <Button type="submit" fullWidth loading={form.loading} className={classes.submit}>
        {text.submitButton}
      </Button>
    </form>
  );
}