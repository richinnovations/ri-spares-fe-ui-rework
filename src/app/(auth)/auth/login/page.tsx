import { Suspense } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { CustomerLoginForm } from '@/features/auth/customer/components/CustomerLoginForm';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export const metadata = {
    title: 'Login | PARTLOGIQ',
    description: 'Login to your PARTLOGIQ account',
};

const text = UI_TEXT.auth.customerLogin;

export default function CustomerLoginPage() {
    return (
        <AuthShell
            title={text.title}
            subtitle={text.subtitle}
            footer={
                <>
                    <p>
                        {text.noAccount} <Link href="/auth/register">{text.registerLink}</Link>
                    </p>
                    <p>
                        {text.supplierPrompt}{' '}
                        <Link href="/auth/supplier/login">{text.supplierLink}</Link>
                    </p>
                    
                </>
            }
        >
            <Suspense fallback={null}>
                <CustomerLoginForm />
            </Suspense>
        </AuthShell>
    );
}
