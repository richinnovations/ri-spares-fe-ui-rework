import Link from 'next/link';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { SupplierRegisterForm } from '@/features/auth/supplier/components/SupplierRegisterForm';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export const metadata = {
    title: 'Supplier Registration | PARTLOGIQ',
    description: 'Register a new PARTLOGIQ supplier account',
};

const text = UI_TEXT.auth.supplierRegister;

export default function SupplierRegisterPage() {
    return (
        <AuthShell
            eyebrow={UI_TEXT.auth.shell.supplierEyebrow}
            title={text.title}
            subtitle={text.subtitle}
            footer={
                <p>
                    {text.alreadyHaveAccount}{' '}
                    <Link href="/auth/supplier/login">{text.loginLink}</Link>
                </p>
            }
        >
            <SupplierRegisterForm />
        </AuthShell>
    );
}
