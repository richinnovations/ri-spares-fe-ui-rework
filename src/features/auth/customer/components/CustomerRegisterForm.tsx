'use client';

import { Alert, Button, Checkbox, PasswordInput, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useCustomerRegisterForm } from '../hooks/useCustomerRegisterForm';
import classes from '../../components/authForm.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.auth.customerRegister;

/** Customer registration fields + submit. Uncontrolled (FormData) — see login form. */
export function CustomerRegisterForm() {
  const form = useCustomerRegisterForm();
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
        label={ar ? 'الاسم الكامل' : text.fullNameLabel}
        name="fullName"
        autoComplete="name"
        required
        error={form.errors.fullName}
      />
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
        autoComplete="new-password"
        required
        error={form.errors.password}
      />
      <PasswordInput
        label={ar ? 'تأكيد كلمة المرور' : text.confirmPasswordLabel}
        name="confirmPassword"
        autoComplete="new-password"
        required
        error={form.errors.confirmPassword}
      />
      <Checkbox
        label={ar ? 'أوافق على الشروط والأحكام' : text.agreeTerms}
        name="agreeTerms"
        error={form.errors.agreeTerms}
      />
      <Button type="submit" fullWidth loading={form.loading} className={classes.submit}>
        {ar ? 'إنشاء حساب' : text.submitButton}
      </Button>
    </form>
  );
}
