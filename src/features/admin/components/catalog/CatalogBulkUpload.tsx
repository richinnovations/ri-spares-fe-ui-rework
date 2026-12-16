/**
 * Catalog Bulk Upload Component
 * 
 * Handles bulk upload of catalog items via Excel file.
 */

'use client';

import { useState } from 'react';
import {
  Modal,
  Text,
  Button,
  Group,
  Stack,
  Progress,
  Alert,
  List,
  Paper,
} from '@mantine/core';
import { Dropzone, MIME_TYPES } from '@mantine/dropzone';
import { MdUpload, MdCheckCircle, MdError, MdDownload, MdClose } from 'react-icons/md';
import { notifications } from '@mantine/notifications';
import { adminCatalogService } from '../../services/adminCatalogService';
import {
  validateUploadFile,
  formatUploadSummary,
  getUploadResultColor,
  parseCatalogUploadErrors,
} from '../../helpers/catalogHelpers';
import type { CatalogUploadResult } from '../../types/admin.types';
import styles from './CatalogBulkUpload.module.scss';

interface CatalogBulkUploadProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CatalogBulkUpload({
  opened,
  onClose,
  onSuccess,
}: CatalogBulkUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState<CatalogUploadResult | null>(null);

  const handleDrop = (files: File[]) => {
    const selectedFile = files[0];
    if (!selectedFile) return;

    // Validate file
    const validation = validateUploadFile(selectedFile);
    if (!validation.valid) {
      notifications.show({
        title: 'Invalid File',
        message: validation.error,
        color: 'red',
      });
      return;
    }

    setFile(selectedFile);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    // Simulate progress (since we don't have real progress from axios)
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const uploadResult = await adminCatalogService.uploadCatalog(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      setResult(uploadResult);

      if (uploadResult.failed === 0) {
        notifications.show({
          title: 'Success',
          message: formatUploadSummary(uploadResult),
          color: 'green',
        });
        onSuccess();
      } else {
        notifications.show({
          title: 'Upload Complete with Errors',
          message: formatUploadSummary(uploadResult),
          color: 'yellow',
        });
      }
    } catch (error: any) {
      clearInterval(progressInterval);
      const errorMessage = error.response?.data?.message || 'Upload failed';
      
      notifications.show({
        title: 'Upload Failed',
        message: errorMessage,
        color: 'red',
      });
      
      setResult({
        message: errorMessage,
        total: 0,
        processed: 0,
        failed: 0,
        errors: [errorMessage],
      });
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    setResult(null);
    setUploadProgress(0);
  };

  const handleClose = () => {
    handleClear();
    onClose();
  };

  const handleDownloadTemplate = () => {
    // Create a simple CSV template
    const headers = ['Part Number', 'Part Name', 'Supplier SKU', 'List Price', 'Currency', 'Is Active'];
    const sampleData = [
      ['PART-001', 'Sample Part 1', 'SKU-001', '99.99', 'USD', 'true'],
      ['PART-002', 'Sample Part 2', 'SKU-002', '149.99', 'USD', 'true'],
    ];

    const csvContent = [
      headers.join(','),
      ...sampleData.map(row => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catalog-upload-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    notifications.show({
      title: 'Template Downloaded',
      message: 'Template file has been downloaded',
      color: 'blue',
    });
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Bulk Upload Catalog"
      size="lg"
      className={styles.modal}
    >
      <Stack gap="md">
        {/* Instructions */}
        <Alert color="blue" variant="light">
          <Text size="sm">
            Upload an Excel or CSV file with catalog items. Download the template below
            for the correct format.
          </Text>
        </Alert>

        {/* Download Template Button */}
        <Button
          variant="light"
          leftSection={<MdDownload />}
          onClick={handleDownloadTemplate}
          fullWidth
        >
          Download Template
        </Button>

        {/* Dropzone */}
        {!file && !result && (
          <Dropzone
            onDrop={handleDrop}
            accept={[MIME_TYPES.csv, MIME_TYPES.xlsx, MIME_TYPES.xls]}
            maxSize={50 * 1024 * 1024} // 50MB
            className={styles.dropzone}
          >
            <Group justify="center" gap="xl" style={{ minHeight: 200, pointerEvents: 'none' }}>
              <Dropzone.Accept>
                <MdUpload size={50} color="var(--mantine-color-blue-6)" />
              </Dropzone.Accept>
              <Dropzone.Reject>
                <MdClose size={50} color="var(--mantine-color-red-6)" />
              </Dropzone.Reject>
              <Dropzone.Idle>
                <MdUpload size={50} color="var(--mantine-color-gray-6)" />
              </Dropzone.Idle>

              <div>
                <Text size="xl" inline>
                  Drag file here or click to select
                </Text>
                <Text size="sm" c="dimmed" inline mt={7}>
                  Accepts CSV, XLS, or XLSX files up to 50MB
                </Text>
              </div>
            </Group>
          </Dropzone>
        )}

        {/* Selected File */}
        {file && !result && (
          <Paper p="md" withBorder>
            <Group justify="space-between">
              <div>
                <Text fw={600}>{file.name}</Text>
                <Text size="sm" c="dimmed">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </Text>
              </div>
              <Button
                variant="light"
                color="red"
                onClick={handleClear}
                disabled={uploading}
              >
                Remove
              </Button>
            </Group>
          </Paper>
        )}

        {/* Upload Progress */}
        {uploading && (
          <Stack gap="xs">
            <Text size="sm" fw={500}>
              Uploading... {uploadProgress}%
            </Text>
            <Progress value={uploadProgress} animated />
          </Stack>
        )}

        {/* Upload Result */}
        {result && (
          <Stack gap="md">
            <Alert
              icon={result.failed === 0 ? <MdCheckCircle /> : <MdError />}
              color={getUploadResultColor(result)}
              variant="light"
            >
              <Text fw={600}>{formatUploadSummary(result)}</Text>
            </Alert>

            {result.failed > 0 && result.errors.length > 0 && (
              <Paper p="md" withBorder>
                <Text fw={600} mb="xs">
                  Errors ({result.errors.length} shown):
                </Text>
                <List size="sm" spacing="xs">
                  {parseCatalogUploadErrors(result.errors.slice(0, 10)).map((error, index) => (
                    <List.Item key={index}>
                      <Text size="sm" c="red">
                        {error}
                      </Text>
                    </List.Item>
                  ))}
                </List>
                {result.errors.length > 10 && (
                  <Text size="sm" c="dimmed" mt="xs">
                    ... and {result.errors.length - 10} more errors
                  </Text>
                )}
              </Paper>
            )}

            <Group justify="flex-end">
              <Button variant="light" onClick={handleClear}>
                Upload Another File
              </Button>
              <Button onClick={handleClose}>
                Done
              </Button>
            </Group>
          </Stack>
        )}

        {/* Action Buttons */}
        {file && !result && !uploading && (
          <Group justify="flex-end" mt="md">
            <Button variant="light" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleUpload} leftSection={<MdUpload />}>
              Upload
            </Button>
          </Group>
        )}
      </Stack>
    </Modal>
  );
}
