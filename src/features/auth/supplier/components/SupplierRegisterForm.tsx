'use client';

import { Alert, Button, Checkbox, PasswordInput, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useSupplierRegisterForm } from '../hooks/useSupplierRegisterForm';
import classes from '../../components/authForm.module.scss';

const text = UI_TEXT.auth.supplierRegister;

export function SupplierRegisterForm() {
  const form = useSupplierRegisterForm();

  return (
    <form ref={form.formRef} className={classes.form} onSubmit={form.handleSubmit} onChange={form.handleChange}>
      {form.error && <Alert tone="error">{form.error}</Alert>}
      <TextInput label={text.businessNameLabel} name="businessName" autoComplete="organization" required error={form.errors.businessName} />
      <TextInput label={text.emailLabel} name="email" type="email" autoComplete="email" required error={form.errors.email} />
      <TextInput label={text.phoneLabel} name="phone" type="tel" autoComplete="tel" required error={form.errors.phone} />
      <PasswordInput label={text.passwordLabel} name="password" autoComplete="new-password" required error={form.errors.password} />
      <PasswordInput label={text.confirmPasswordLabel} name="confirmPassword" autoComplete="new-password" required error={form.errors.confirmPassword} />
      <Checkbox label={text.agreeTerms} name="agreeTerms" error={form.errors.agreeTerms} />
      <Button type="submit" fullWidth loading={form.loading} className={classes.submit}>
        {text.submitButton}
      </Button>
    </form>
  );
}