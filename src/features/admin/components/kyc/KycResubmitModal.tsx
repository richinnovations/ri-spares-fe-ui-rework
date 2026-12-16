/**
 * KYC Resubmit Modal Component
 * 
 * Modal for requesting document resubmission with per-document flagging.
 */

'use client';

import { useState } from 'react';
import { Modal, Button, Textarea, Checkbox, Group, Alert, Badge } from '@mantine/core';
import { MdRefresh, MdInfo } from 'react-icons/md';
import type { KycDocument } from '../../types/admin.types';
import { validateKycResubmit, formatDocumentType } from '../../helpers/kycHelpers';
import styles from './KycModals.module.scss';

interface KycResubmitModalProps {
  opened: boolean;
  onClose: () => void;
  onRequestResubmit: (data: {
    flaggedDocuments: Array<{ documentId: string; reason: string }>;
    note?: string;
  }) => Promise<void>;
  documents: KycDocument[];
  loading: boolean;
}

interface FlaggedDoc {
  documentId: string;
  reason: string;
}

export default function KycResubmitModal({
  opened,
  onClose,
  onRequestResubmit,
  documents,
  loading,
}: KycResubmitModalProps) {
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const [docReasons, setDocReasons] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const handleToggleDocument = (docId: string) => {
    const newSelected = new Set(selectedDocs);
    if (newSelected.has(docId)) {
      newSelected.delete(docId);
      const newReasons = { ...docReasons };
      delete newReasons[docId];
      setDocReasons(newReasons);
    } else {
      newSelected.add(docId);
    }
    setSelectedDocs(newSelected);
  };

  const handleReasonChange = (docId: string, reason: string) => {
    setDocReasons({
      ...docReasons,
      [docId]: reason,
    });
  };

  const handleSubmit = async () => {
    const flaggedDocuments: FlaggedDoc[] = Array.from(selectedDocs).map(docId => ({
      documentId: docId,
      reason: docReasons[docId] || '',
    }));

    const data = {
      flaggedDocuments,
      note: note.trim() || undefined,
    };

    const validation = validateKycResubmit(data);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);
    await onRequestResubmit(data);
    handleClose();
  };

  const handleClose = () => {
    setSelectedDocs(new Set());
    setDocReasons({});
    setNote('');
    setErrors([]);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Request Document Resubmission"
      size="lg"
      centered
    >
      <div className={styles.modalContent}>
        <Alert icon={<MdInfo size={20} />} color="blue" variant="light" mb="md">
          Select documents that need to be resubmitted and provide a reason for each.
        </Alert>

        <div className={styles.documentList}>
          {documents.map(doc => {
            const isSelected = selectedDocs.has(doc.id);
            
            return (
              <div key={doc.id} className={styles.documentItem}>
                <div className={styles.documentHeader}>
                  <Checkbox
                    checked={isSelected}
                    onChange={() => handleToggleDocument(doc.id)}
                    label={
                      <div className={styles.documentLabel}>
                        <span>{doc.fileName}</span>
                        <Badge size="sm" variant="light">
                          {formatDocumentType(doc.documentType)}
                        </Badge>
                      </div>
                    }
                  />
                </div>

                {isSelected && (
                  <Textarea
                    placeholder="Explain why this document needs to be resubmitted..."
                    value={docReasons[doc.id] || ''}
                    onChange={(e) => handleReasonChange(doc.id, e.currentTarget.value)}
                    minRows={2}
                    maxRows={4}
                    maxLength={500}
                    required
                    className={styles.reasonInput}
                    description={`${(docReasons[doc.id] || '').length}/500 characters (minimum 5)`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {selectedDocs.size === 0 && (
          <p className={styles.hint}>
            Select at least one document to flag for resubmission
          </p>
        )}

        <Textarea
          label="Additional Note (Optional)"
          placeholder="Add any additional instructions for the supplier..."
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
          minRows={3}
          maxRows={6}
          maxLength={1000}
          description={`${note.length}/1000 characters`}
          mt="md"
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
            leftSection={<MdRefresh size={18} />}
            color="blue"
            onClick={handleSubmit}
            loading={loading}
            disabled={selectedDocs.size === 0}
          >
            Request Resubmission
          </Button>
        </Group>
      </div>
    </Modal>
  );
}
