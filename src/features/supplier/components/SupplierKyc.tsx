'use client';

import { useEffect, useState } from 'react';
import {
    Title, Paper, Stack, Button, Text, Box, Group, Badge, Loader,
    SimpleGrid, ActionIcon, Alert,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
    FaFileAlt, FaTrash, FaCheckCircle, FaClock, FaTimesCircle, FaUpload, FaInfoCircle,
} from 'react-icons/fa';
import {
    supplierKycApi,
    type KycApplication,
    type KycDocument,
    type KycDocumentType,
    type KycStatus,
} from '@/lib/api/supplierKycApi';

const REQUIRED_DOCS: { type: KycDocumentType; label: string; description: string }[] = [
    { type: 'BUSINESS_REGISTRATION', label: 'Business Registration', description: 'Trade license or incorporation certificate' },
    { type: 'TAX_CERTIFICATE', label: 'Tax Certificate', description: 'VAT / Tax ID document' },
    { type: 'OWNER_ID', label: 'Owner ID', description: 'Passport or national ID of business owner' },
    { type: 'ADDRESS_PROOF', label: 'Address Proof', description: 'Utility bill or lease agreement' },
];

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface StatusMeta {
    color: string;
    icon: React.ReactNode;
    label: string;
}

const STATUS_META: Record<KycStatus, StatusMeta> = {
    NOT_SUBMITTED: { color: 'gray', icon: <FaClock />, label: 'Not Submitted' },
    PENDING: { color: 'yellow', icon: <FaClock />, label: 'Under Review' },
    APPROVED: { color: 'green', icon: <FaCheckCircle />, label: 'Approved' },
    REJECTED: { color: 'red', icon: <FaTimesCircle />, label: 'Rejected' },
};

function getStatusMeta(status: KycStatus | string | null | undefined): StatusMeta {
    if (!status) return STATUS_META.NOT_SUBMITTED;
    const upper = String(status).toUpperCase();
    const aliasMap: Record<string, KycStatus> = {
        NOT_SUBMITTED: 'NOT_SUBMITTED',
        PENDING: 'PENDING',
        SUBMITTED: 'PENDING',
        PENDING_REVIEW: 'PENDING',
        UNDER_REVIEW: 'PENDING',
        IN_REVIEW: 'PENDING',
        RESUBMIT_REQUIRED: 'REJECTED',
        APPROVED: 'APPROVED',
        VERIFIED: 'APPROVED',
        REJECTED: 'REJECTED',
        DECLINED: 'REJECTED',
    };
    const mapped = aliasMap[upper] ?? 'NOT_SUBMITTED';
    return STATUS_META[mapped];
}

export default function SupplierKyc() {
    const [application, setApplication] = useState<KycApplication | null>(null);
    const [loading, setLoading] = useState(true);
    const [uploadingType, setUploadingType] = useState<KycDocumentType | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const loadStatus = async () => {
        try {
            const data = await supplierKycApi.getStatus();
            setApplication(data);
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to load KYC';
            notifications.show({ title: 'Error', message: msg, color: 'red' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadStatus(); }, []);

    const docByType = (type: KycDocumentType): KycDocument | undefined =>
        application?.documents.find(d => d.documentType === type);

    const handleUpload = async (type: KycDocumentType, file: File) => {
        // Only image files allowed
        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            notifications.show({
                title: 'Invalid File Type',
                message: 'Only image files are allowed (JPG, PNG, WEBP).',
                color: 'red',
            });
            return;
        }

        // File-size cap
        if (file.size > MAX_FILE_SIZE_BYTES) {
            notifications.show({
                title: 'File Too Large',
                message: 'Maximum file size is 5 MB.',
                color: 'red',
            });
            return;
        }

        setUploadingType(type);
        try {
            await supplierKycApi.uploadDocument(type, file);
            notifications.show({ title: 'Uploaded', message: 'Document uploaded successfully', color: 'teal' });
            await loadStatus();
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Upload failed';
            notifications.show({ title: 'Upload Failed', message: msg, color: 'red' });
        } finally {
            setUploadingType(null);
        }
    };

    const handleDelete = async (documentId: string) => {
        try {
            await supplierKycApi.deleteDocument(documentId);
            notifications.show({ title: 'Removed', message: 'Document deleted', color: 'teal' });
            await loadStatus();
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Delete failed';
            notifications.show({ title: 'Error', message: msg, color: 'red' });
        }
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            await supplierKycApi.submit();
            notifications.show({
                title: 'Documents Submitted Successfully',
                message: "Your KYC is now under review. We'll notify you by email within 1–2 business days.",
                color: 'teal',
                autoClose: 6000,
            });
            await loadStatus();
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Submission failed';
            notifications.show({ title: 'Error', message: msg, color: 'red' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <Box p="xl" ta="center"><Loader /></Box>;
    }

    const status = application?.status ?? 'NOT_SUBMITTED';
    const meta = getStatusMeta(status);
    const allUploaded = REQUIRED_DOCS.every(d => docByType(d.type));
    const canEdit = status === 'NOT_SUBMITTED' || status === 'REJECTED';
    const canSubmit = canEdit && allUploaded && !submitting;

    return (
        <Stack gap="xl">
            <Group justify="space-between" align="center">
                <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
                    KYC Verification
                </Title>
                <Badge size="lg" color={meta.color} leftSection={meta.icon} variant="light">
                    {meta.label}
                </Badge>
            </Group>

            {status === 'PENDING' && (
                <Alert color="yellow" icon={<FaClock />} title="Documents Submitted — Verification in Progress">
                    <Stack gap="xs">
                        <Text size="sm">
                            Your KYC documents have been uploaded successfully. Our team will review them and verify your account shortly.
                        </Text>
                        <Text size="sm">
                            Verification typically takes <strong>1–2 business days</strong>. You'll be notified by email once your account is approved, and you'll then get full access to list parts, receive orders, and manage your inventory.
                        </Text>
                        <Text size="xs" c="dimmed" mt="xs">
                            In the meantime, you can still update your profile and store settings.
                        </Text>
                    </Stack>
                </Alert>
            )}

            {status === 'REJECTED' && application?.rejectionReason && (
                <Alert color="red" icon={<FaTimesCircle />} title="Application Rejected">
                    {application.rejectionReason}. Please re-upload the required documents and resubmit.
                </Alert>
            )}

            {status === 'APPROVED' && (
                <Alert color="green" icon={<FaCheckCircle />} title="Account Verified">
                    Your account is verified and fully active. You now have full access to all supplier features.
                </Alert>
            )}

            {canEdit && (
                <Alert color="blue" variant="light" icon={<FaInfoCircle />} title="Only image files are accepted">
                    <Text size="xs" c="dimmed">
                        Supported formats: JPG, JPEG, PNG, WEBP. Maximum 5 MB per file. Please ensure documents are clear and fully readable.
                    </Text>
                </Alert>
            )}

            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
                {REQUIRED_DOCS.map((doc) => {
                    const uploaded = docByType(doc.type);
                    const isUploading = uploadingType === doc.type;

                    return (
                        <Paper key={doc.type} withBorder p="lg" radius="md">
                            <Stack gap="sm">
                                <Group justify="space-between" align="flex-start">
                                    <Box>
                                        <Text fw={700} size="md">{doc.label}</Text>
                                        <Text size="xs" c="dimmed">{doc.description}</Text>
                                    </Box>
                                    {uploaded && <FaCheckCircle color="#10b981" size={20} />}
                                </Group>

                                {uploaded ? (
                                    <Group justify="space-between" p="sm" style={{ backgroundColor: '#f0fdfa', borderRadius: 6 }}>
                                        <Group gap="xs">
                                            <FaFileAlt color="#0d9488" />
                                            <Text size="sm" truncate style={{ maxWidth: 200 }}>{uploaded.fileName}</Text>
                                        </Group>
                                        {canEdit && (
                                            <ActionIcon color="red" variant="subtle" onClick={() => handleDelete(uploaded.id)}>
                                                <FaTrash size={14} />
                                            </ActionIcon>
                                        )}
                                    </Group>
                                ) : (
                                    <Box style={{ position: 'relative' }}>
                                        <Button
                                            fullWidth
                                            variant="light"
                                            color="teal"
                                            leftSection={isUploading ? <Loader size="xs" /> : <FaUpload />}
                                            disabled={!canEdit || isUploading}
                                        >
                                            {isUploading ? 'Uploading…' : 'Upload Image'}
                                        </Button>
                                        {canEdit && !isUploading && (
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) handleUpload(doc.type, file);
                                                    e.target.value = '';
                                                }}
                                                style={{
                                                    position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer',
                                                }}
                                            />
                                        )}
                                    </Box>
                                )}
                            </Stack>
                        </Paper>
                    );
                })}
            </SimpleGrid>

            {canEdit && (
                <Button
                    size="lg" color="teal" disabled={!canSubmit} onClick={handleSubmit}
                    leftSection={submitting ? <Loader size="xs" color="var(--pl-color-on-primary)" /> : null}
                >
                    {submitting ? 'Submitting…' : allUploaded ? 'Submit for Review' : `Upload all ${REQUIRED_DOCS.length} documents to submit`}
                </Button>
            )}
        </Stack>
    );
}