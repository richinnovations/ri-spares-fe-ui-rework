'use client';

import { Alert, Button, PasswordInput, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useSupplierLoginForm } from '../hooks/useSupplierLoginForm';
import classes from '../../components/authForm.module.scss';
import Link from 'next/link';

const text = UI_TEXT.auth.supplierLogin;

export function SupplierLoginForm() {
  const form = useSupplierLoginForm();

  return (
    <form ref={form.formRef} className={classes.form} onSubmit={form.handleSubmit} onChange={form.handleChange}>
      {form.error && <Alert tone="error">{form.error}</Alert>}
      <TextInput label={text.emailLabel} name="email" type="email" autoComplete="email" required error={form.errors.email} />
      <PasswordInput label={text.passwordLabel} name="password" autoComplete="current-password" required error={form.errors.password} />
      <div className={classes.forgotRow}>
        <Link href="/auth/forgot-password">{UI_TEXT.auth.customerLogin.forgotPassword}</Link>
      </div>
      <Button type="submit" fullWidth loading={form.loading} className={classes.submit}>
        {text.submitButton}
      </Button>
    </form>
  );
}