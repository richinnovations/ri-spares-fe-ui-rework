/**
 * KYC Approve Modal Component
 * 
 * Modal for approving KYC applications with optional note and expiry date.
 */

'use client';

import { useState } from 'react';
import { Modal, Button, Textarea, Group } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { MdCheckCircle } from 'react-icons/md';
import { validateKycApproval } from '../../helpers/kycHelpers';
import styles from './KycModals.module.scss';

interface KycApproveModalProps {
  opened: boolean;
  onClose: () => void;
  onApprove: (data: { note?: string; expiresAt?: string }) => Promise<void>;
  loading: boolean;
}

export default function KycApproveModal({
  opened,
  onClose,
  onApprove,
  loading,
}: KycApproveModalProps) {
  const [note, setNote] = useState('');
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async () => {
    const data = {
      note: note.trim() || undefined,
      expiresAt: expiresAt?.toISOString(),
    };

    const validation = validateKycApproval(data);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);
    await onApprove(data);
    handleClose();
  };

  const handleClose = () => {
    setNote('');
    setExpiresAt(null);
    setErrors([]);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Approve KYC Application"
      size="md"
      centered
    >
      <div className={styles.modalContent}>
        <p className={styles.description}>
          Approving this application will activate the supplier account and allow them to list
          parts on the marketplace.
        </p>

        <Textarea
          label="Internal Note (Optional)"
          placeholder="Add any internal notes about this approval..."
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
          minRows={3}
          maxRows={6}
          maxLength={1000}
          description={`${note.length}/1000 characters`}
        />

        <DatePickerInput
          label="KYC Expiry Date (Optional)"
          placeholder="Select expiry date"
          value={expiresAt}
          onChange={(v) => setExpiresAt(v ? new Date(v) : null)}
          minDate={new Date()}
          clearable
          description="Set when this KYC approval expires and requires renewal"
        />

        {errors.length > 0 && (
          <div className={styles.errors}>
            {errors.map((error, index) => (
              <p key={index} className={styles.error}>
                {error}
              </p>
            ))}
          </div>
        )}

        <Group justify="flex-end" mt="xl">
          <Button variant="subtle" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            leftSection={<MdCheckCircle size={18} />}
            color="green"
            onClick={handleSubmit}
            loading={loading}
          >
            Approve KYC
          </Button>
        </Group>
      </div>
    </Modal>
  );
}
