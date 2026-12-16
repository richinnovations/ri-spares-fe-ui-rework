import { Suspense } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { SupplierLoginForm } from '@/features/auth/supplier/components/SupplierLoginForm';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export const metadata = {
    title: 'Supplier Login | PARTLOGIQ',
    description: 'Login to your PARTLOGIQ supplier account',
};

const text = UI_TEXT.auth.supplierLogin;

export default function SupplierLoginPage() {
    return (
        <AuthShell
            eyebrow={UI_TEXT.auth.shell.supplierEyebrow}
            title={text.title}
            subtitle={text.subtitle}
            footer={
                <>
                    <p>
                        {text.noAccount}{' '}
                        <Link href="/auth/supplier/register">{text.registerLink}</Link>
                    </p>
                    <p>
                        {text.customerPrompt} <Link href="/auth/login">{text.customerLink}</Link>
                    </p>
                    
                </>
            }
        >
            <Suspense fallback={null}>
                <SupplierLoginForm />
            </Suspense>
        </AuthShell>
    );
}
