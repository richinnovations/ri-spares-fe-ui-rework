'use client';

import { useState } from 'react';
import { Modal, Checkbox, Badge } from '@mantine/core';
import { MdImage, MdPictureAsPdf, MdInsertDriveFile } from 'react-icons/md';
import type { KycDocument } from '../../types/admin.types';
import {
    formatDocumentType,
    formatKycDate,
    formatFileSize,
    getDocumentUrl,
    isPdfDocument,
    isImageDocument,
} from '../../helpers/kycHelpers';
import styles from './KycDocumentViewer.module.scss';

interface KycDocumentViewerProps {
    documents: KycDocument[];
    selectedDocuments?: string[];
    onToggleDocument?: (documentId: string) => void;
    showCheckboxes?: boolean;
}

function resolveDocumentUrl(doc: KycDocument): string {
    if (doc.viewUrl) return doc.viewUrl;
    if (doc.fileUrl) {
        if (doc.fileUrl.startsWith('http')) return doc.fileUrl;
        return getDocumentUrl(doc.fileUrl);
    }
    if (doc.publicId) return getDocumentUrl(doc.publicId);
    return '';
}

function detectKind(doc: KycDocument): 'pdf' | 'image' | 'other' {
    if (isPdfDocument(doc.mimeType)) return 'pdf';
    if (isImageDocument(doc.mimeType)) return 'image';
    const name = doc.fileName.toLowerCase();
    if (name.endsWith('.pdf')) return 'pdf';
    if (/\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(name)) return 'image';
    return 'other';
}

function PdfPreview({ url, fileName }: { url: string; fileName: string }) {
    const embedUrl = `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <iframe src={embedUrl} title={fileName} style={{ width: '100%', height: '70vh', border: 'none' }} />
            <a href={url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#0d9488', textDecoration: 'underline', textAlign: 'right' }}>
                Open original in new tab ↗
            </a>
        </div>
    );
}
function ImagePreview({ url, fileName }: { url: string; fileName: string }) {
    return (
        <img
            src={url}
            alt={fileName}
            style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', display: 'block', margin: '0 auto' }}
        />
    );
}

function UnsupportedPreview({ url }: { url: string }) {
    return (
        <div style={{ textAlign: 'center', padding: 32 }}>
            <MdInsertDriveFile size={64} />
            <p>Preview not available for this file type</p>
            <a href={url} target="_blank" rel="noopener noreferrer">
                Open file in new tab
            </a>
        </div>
    );
}

export default function KycDocumentViewer({
    documents,
    selectedDocuments = [],
    onToggleDocument,
    showCheckboxes = false,
}: KycDocumentViewerProps) {
    const [previewDoc, setPreviewDoc] = useState<KycDocument | null>(null);

    if (documents.length === 0) {
        return (
            <div className={styles.emptyState}>
                <MdImage size={48} />
                <p>No documents uploaded</p>
            </div>
        );
    }

    const previewUrl = previewDoc ? resolveDocumentUrl(previewDoc) : '';
    const previewKind = previewDoc ? detectKind(previewDoc) : 'other';

    const renderPreview = () => {
        if (!previewDoc) return null;
        if (!previewUrl) {
            return (
                <div style={{ textAlign: 'center', padding: 32 }}>
                    <MdInsertDriveFile size={64} />
                    <p>Document URL is unavailable</p>
                </div>
            );
        }
        if (previewKind === 'pdf') return <PdfPreview url={previewUrl} fileName={previewDoc.fileName} />;
        if (previewKind === 'image') return <ImagePreview url={previewUrl} fileName={previewDoc.fileName} />;
        return <UnsupportedPreview url={previewUrl} />;
    };

    return (
        <>
            <div className={styles.documentGrid}>
                {documents.map((doc) => {
                    const isSelected = selectedDocuments.includes(doc.id);
                    const documentUrl = resolveDocumentUrl(doc);
                    const kind = detectKind(doc);

                    return (
                        <div
                            key={doc.id}
                            className={`${styles.documentCard} ${isSelected ? styles.selected : ''} ${doc.flaggedReason ? styles.flagged : ''}`}
                        >
                            {showCheckboxes && onToggleDocument && (
                                <Checkbox
                                    checked={isSelected}
                                    onChange={() => onToggleDocument(doc.id)}
                                    className={styles.checkbox}
                                    aria-label={`Select ${doc.fileName}`}
                                />
                            )}

                            <div
                                className={styles.thumbnail}
                                onClick={() => setPreviewDoc(doc)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') setPreviewDoc(doc);
                                }}
                                aria-label={`Preview ${doc.fileName}`}
                            >
                                {kind === 'pdf' ? (
                                    <div className={styles.pdfIcon}>
                                        <MdPictureAsPdf size={48} />
                                        <span>PDF</span>
                                    </div>
                                ) : kind === 'image' && documentUrl ? (
                                    <img src={documentUrl} alt={doc.fileName} loading="lazy" />
                                ) : (
                                    <div className={styles.unknownIcon}>
                                        <MdInsertDriveFile size={48} />
                                        <span>File</span>
                                    </div>
                                )}
                            </div>

                            <div className={styles.info}>
                                <Badge size="sm" variant="light" className={styles.typeBadge}>
                                    {formatDocumentType(doc.documentType)}
                                </Badge>
                                <p className={styles.fileName} title={doc.fileName}>
                                    {doc.fileName}
                                </p>
                                <div className={styles.metadata}>
                                    <span className={styles.date}>{formatKycDate(doc.createdAt)}</span>
                                    {doc.fileSize && <span className={styles.size}>{formatFileSize(doc.fileSize)}</span>}
                                </div>
                                {doc.flaggedReason && (
                                    <Badge color="orange" size="sm" className={styles.flaggedBadge}>
                                        Flagged: {doc.flaggedReason}
                                    </Badge>
                                )}
                                {doc.expiresAt && (
                                    <Badge color="gray" size="xs" variant="outline" className={styles.expiryBadge}>
                                        Expires: {formatKycDate(doc.expiresAt)}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <Modal
                opened={!!previewDoc}
                onClose={() => setPreviewDoc(null)}
                size="xl"
                title={previewDoc?.fileName}
                centered
            >
                {renderPreview()}
            </Modal>
        </>
    );
}