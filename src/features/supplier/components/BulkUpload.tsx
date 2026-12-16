'use client';

import { useState } from 'react';
import { Title, Paper, Stack, Button, Text, Box, Group, Select, Loader } from '@mantine/core';
import { FaFileExcel } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import { supplierApi, type BulkUploadType } from '@/lib/api/supplierApi';

export default function BulkUpload() {
    const [file, setFile] = useState<File | null>(null);
    const [uploadType, setUploadType] = useState<BulkUploadType>('inventory');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [fileInputKey, setFileInputKey] = useState(0);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setMessage('');
        }
    };

    const handleDownloadSample = () => {
        const isCatalog = uploadType === 'catalog';

        const headers = isCatalog
            ? ["Parts (OEM Part Number)", "Display Name", "Unit Price", "Part Type", "Condition", "Minimum Order Quantity", "Has Physical Inventory", "Estimated Procurement Days"]
            : ["Parts (OEM Part Number)", "Display Name", "Quantity Available", "Quantity Reserved", "Cost Price", "Part Type", "Condition", "Is Active"];

        const sampleRow = isCatalog
            ? ["BRK-12345", "Brake Pad Set", 45.00, "OEM", "NEW", 1, "TRUE", 2]
            : ["BRK-12345", "Brake Pad Set", 50, 0, 45.00, "OEM", "NEW", "TRUE"];

        const data = [headers, sampleRow];

        const worksheet = XLSX.utils.aoa_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

        XLSX.writeFile(workbook, `Sample_${uploadType}.xlsx`);
    };

    const handleUpload = async () => {
        if (!file || !uploadType) {
            setMessage('Please select a file and upload type.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const result = await supplierApi.bulkUpload(uploadType, file);
            setMessage(`Success! Total records: ${result.total}, Processed: ${result.processed}`);
            setFile(null);
            setFileInputKey(k => k + 1);
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Upload failed';
            setMessage(`Upload failed: ${msg}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Stack gap="xl">
            <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>Bulk Upload</Title>

            <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff', textAlign: 'center' }}>
                <Stack gap="xl" style={{ maxWidth: '600px', margin: '0 auto', alignItems: 'center' }}>

                    <Title order={3} fw={800} style={{ fontSize: '24px', color: '#1e293b' }}>
                        Update a group of Products using Sample Spreadsheet
                    </Title>

                    <Group gap="md">
                        <Select
                            label="Upload Type"
                            placeholder="Select Type"
                            data={[
                                { value: 'inventory', label: 'Inventory (Updates stock)' },
                                { value: 'catalog', label: 'Catalog (Updates pricing rules)' },
                            ]}
                            value={uploadType}
                            onChange={(value) => setUploadType((value as BulkUploadType) || 'inventory')}
                            style={{ textAlign: 'left', width: '220px' }}
                        />
                        <Button color="dark" size="md" radius="sm" fw={600} style={{ marginTop: '24px' }} onClick={handleDownloadSample}>
                            Download Sample Spreadsheet
                        </Button>
                    </Group>

                    <Box style={{
                        width: '100%',
                        border: '2px dashed #e2e8f0',
                        borderRadius: '8px',
                        padding: '40px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '12px',
                        position: 'relative'
                    }}>
                        <FaFileExcel size={48} color="#10b981" />

                        <input
                            key={fileInputKey}
                            type="file"
                            accept=".xlsx"
                            onChange={handleFileChange}
                            style={{
                                opacity: 0,
                                position: 'absolute',
                                top: 0, left: 0, right: 0, bottom: 0,
                                cursor: 'pointer',
                                width: '100%',
                                height: '100%'
                            }}
                        />

                        {file ? (
                            <Text fw={700} color="teal">{file.name}</Text>
                        ) : (
                            <Text size="sm" fw={600} color="blue">Choose the file</Text>
                        )}
                        <Text size="xs" c="dimmed">
                            Only Excel (.xlsx) format allowed triggers flawlessly
                        </Text>
                    </Box>

                    {message && (
                        <Text size="sm" fw={600} color={message.startsWith('Success') ? 'green' : 'red'}>
                            {message}
                        </Text>
                    )}

                    <Button color="blue" fullWidth size="md" radius="sm" onClick={handleUpload} disabled={loading || !file}>
                        {loading ? <Loader size="xs" color="var(--pl-color-on-primary)" /> : 'Start Import'}
                    </Button>

                </Stack>
            </Paper>
        </Stack>
    );
}