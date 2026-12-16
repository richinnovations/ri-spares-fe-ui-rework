import { Suspense } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { AdminLoginForm } from '@/features/auth/admin/components/AdminLoginForm';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export const metadata = {
    title: 'Admin Login | PARTLOGIQ',
    description: 'Login to PARTLOGIQ admin dashboard',
};

const text = UI_TEXT.auth.adminLogin;

export default function AdminLoginPage() {
    return (
        <AuthShell
            eyebrow={UI_TEXT.auth.shell.adminEyebrow}
            title={text.title}
            subtitle={text.subtitle}
            footer={
                <p>
                    {text.customerPrompt} <Link href="/auth/login">{text.customerLink}</Link>
                </p>
            }
        >
            <Suspense fallback={null}>
                <AdminLoginForm />
            </Suspense>
        </AuthShell>
    );
}
