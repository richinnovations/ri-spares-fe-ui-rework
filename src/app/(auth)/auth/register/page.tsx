import Link from 'next/link';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { CustomerRegisterForm } from '@/features/auth/customer/components/CustomerRegisterForm';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export const metadata = {
    title: 'Register | PARTLOGIQ',
    description: 'Create your PARTLOGIQ account',
};

const text = UI_TEXT.auth.customerRegister;

export default function CustomerRegisterPage() {
    return (
        <AuthShell
            title={text.title}
            subtitle={text.subtitle}
            footer={
                <p>
                    {text.alreadyHaveAccount} <Link href="/auth/login">{text.loginLink}</Link>
                </p>
            }
        >
            <CustomerRegisterForm />
        </AuthShell>
    );
}
