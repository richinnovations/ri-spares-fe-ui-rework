'use client';

import { Alert, Button, PasswordInput, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useCustomerLoginForm } from '../hooks/useCustomerLoginForm';
import classes from '../../components/authForm.module.scss';
import Link from 'next/link';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.auth.customerLogin;

/**
 * Customer login fields + submit. Page chrome (title, links) lives in AuthShell.
 * Inputs are uncontrolled (named, read via FormData on submit) so anything the
 * user types before React hydrates is preserved.
 */
export function CustomerLoginForm() {
  const form = useCustomerLoginForm();
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';

  return (
    <form
      ref={form.formRef}
      className={classes.form}
      onSubmit={form.handleSubmit}
      onChange={form.handleChange}
    >
      {form.error && <Alert tone="error">{form.error}</Alert>}
      <TextInput
        label={ar ? 'البريد الإلكتروني' : text.emailLabel}
        name="email"
        type="email"
        autoComplete="email"
        required
        error={form.errors.email}
      />
      <PasswordInput
        label={ar ? 'كلمة المرور' : text.passwordLabel}
        name="password"
        autoComplete="current-password"
        required
        error={form.errors.password}
      />

      <div className={classes.forgotRow}>
        <Link href="/auth/forgot-password">{ar ? 'هل نسيت كلمة المرور؟' : UI_TEXT.auth.customerLogin.forgotPassword}</Link>
      </div>
      <Button type="submit" fullWidth loading={form.loading} className={classes.submit}>
        {ar ? 'تسجيل الدخول' : text.submitButton}
      </Button>
    </form>
  );
}
