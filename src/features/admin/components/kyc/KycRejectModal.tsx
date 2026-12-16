/**
 * KYC Reject Modal Component
 * 
 * Modal for rejecting KYC applications with required reason.
 */

'use client';

import { useState } from 'react';
import { Modal, Button, Textarea, Checkbox, Group, Alert } from '@mantine/core';
import { MdCancel, MdWarning } from 'react-icons/md';
import { validateKycRejection } from '../../helpers/kycHelpers';
import styles from './KycModals.module.scss';

interface KycRejectModalProps {
  opened: boolean;
  onClose: () => void;
  onReject: (data: { reason: string; allowResubmit?: boolean }) => Promise<void>;
  loading: boolean;
}

export default function KycRejectModal({
  opened,
  onClose,
  onReject,
  loading,
}: KycRejectModalProps) {
  const [reason, setReason] = useState('');
  const [allowResubmit, setAllowResubmit] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = async () => {
    const data = {
      reason: reason.trim(),
      allowResubmit,
    };

    const validation = validateKycRejection(data);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);
    await onReject(data);
    handleClose();
  };

  const handleClose = () => {
    setReason('');
    setAllowResubmit(true);
    setErrors([]);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Reject KYC Application"
      size="md"
      centered
    >
      <div className={styles.modalContent}>
        <Alert icon={<MdWarning size={20} />} color="red" variant="light" mb="md">
          This action will reject the KYC application. The supplier will be notified with your
          reason.
        </Alert>

        <Textarea
          label="Rejection Reason"
          placeholder="Explain why this application is being rejected..."
          value={reason}
          onChange={(e) => setReason(e.currentTarget.value)}
          minRows={4}
          maxRows={8}
          maxLength={1000}
          required
          error={errors.length > 0 ? errors[0] : undefined}
          description={`${reason.length}/1000 characters (minimum 10)`}
        />

        <Checkbox
          label="Allow supplier to resubmit application"
          checked={allowResubmit}
          onChange={(e) => setAllowResubmit(e.currentTarget.checked)}
          description="If unchecked, the supplier will need to contact support to reapply"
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
            leftSection={<MdCancel size={18} />}
            color="red"
            onClick={handleSubmit}
            loading={loading}
          >
            Reject Application
          </Button>
        </Group>
      </div>
    </Modal>
  );
}
