'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Loader, Box, Stack, Title, Text, Button, Alert } from '@mantine/core';
import { FaLock, FaClock } from 'react-icons/fa';
import { supplierKycApi, type KycStatus } from '@/lib/api/supplierKycApi';

// Routes always accessible regardless of KYC status
const ALLOWED_PATHS = ['/supplier/kyc', '/supplier/settings'];

export default function ActivationGate({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [status, setStatus] = useState<KycStatus | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supplierKycApi.getStatus()
            .then(app => setStatus(app.status))
            .catch(() => setStatus('NOT_SUBMITTED'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <Box p="xl" ta="center"><Loader /></Box>;
    }

    const isAllowedPath = ALLOWED_PATHS.some(p => pathname?.startsWith(p));

    if (status === 'APPROVED' || isAllowedPath) {
        return <>{children}</>;
    }

    return (
        <Box p="xl">
            <Stack align="center" gap="md" maw={500} mx="auto" mt={60}>
                <Box p="md" style={{ backgroundColor: '#fef3c7', borderRadius: '50%' }}>
                    {status === 'PENDING' ? <FaClock size={32} color="#d97706" /> : <FaLock size={32} color="#d97706" />}
                </Box>
                <Title order={2} ta="center">Activation Pending</Title>
                <Text c="dimmed" ta="center">
                    {status === 'PENDING'
                        ? 'Your KYC application is under review. You\'ll get full access once approved by our team.'
                        : status === 'REJECTED'
                            ? 'Your KYC was rejected. Please update your documents and resubmit.'
                            : 'Complete your KYC verification to activate your supplier account.'}
                </Text>
                <Button color="teal" size="md" onClick={() => router.push('/supplier/kyc')}>
                    {status === 'PENDING' ? 'View KYC Status' : 'Complete KYC'}
                </Button>
            </Stack>
        </Box>
    );
}