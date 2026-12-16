// src/app/(auth)/auth/reset-password/page.tsx
import { Suspense } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { ResetPasswordForm } from '@/features/auth/customer/components/ResetPasswordForm';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export const metadata = {
    title: 'Reset Password | PARTLOGIQ',
    description: 'Set a new password for your PARTLOGIQ account',
};

const text = UI_TEXT.auth.resetPassword;

export default function ResetPasswordPage() {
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
            {/* Suspense is required: ResetPasswordForm reads useSearchParams. */}
            <Suspense fallback={null}>
                <ResetPasswordForm />
            </Suspense>
        </AuthShell>
    );
}