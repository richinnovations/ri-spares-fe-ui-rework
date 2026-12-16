// src/app/(auth)/auth/forgot-password/page.tsx
import { Suspense } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { ForgotPasswordForm } from '@/features/auth/customer/components/ForgotPasswordForm';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export const metadata = {
    title: 'Forgot Password | PARTLOGIQ',
    description: 'Reset your PARTLOGIQ account password',
};

const text = UI_TEXT.auth.forgotPassword;

export default function ForgotPasswordPage() {
    return (
        <AuthShell
            title={text.title}
            subtitle={text.subtitle}
            footer={
                <p>
                    {text.rememberPrompt} <Link href="/auth/login">{text.loginLink}</Link>
                </p>
            }
        >
            <Suspense fallback={null}>
                <ForgotPasswordForm />
            </Suspense>
        </AuthShell>
    );
}