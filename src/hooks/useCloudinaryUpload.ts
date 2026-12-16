'use client';

import { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import searchApi from '@/lib/api/searchApi';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type {
    SignedUrlResponse,
    CloudinaryUploadResponse,
    UploadState,
} from '@/features/search/types/uploadTypes';

const INITIAL_STATE: UploadState = {
    status: 'idle',
    progress: 0,
    secureUrl: null,
    error: null,
    localPreviewUrl: null,
};

/**
 * Reusable hook for uploading files to Cloudinary via the backend signed-URL flow.
 *
 * Usage:
 * ```tsx
 * const upload = useCloudinaryUpload();
 * const url = await upload.uploadFile(file);
 * // upload.state.progress → 0-100
 * // upload.state.status → 'idle' | 'signing' | 'uploading' | 'success' | 'error'
 * ```
 */
export function useCloudinaryUpload() {
    const [state, setState] = useState<UploadState>(INITIAL_STATE);
    const abortRef = useRef<AbortController | null>(null);
    const previewUrlRef = useRef<string | null>(null);

    /** Clean up the local object URL to prevent memory leaks */
    const revokePreview = useCallback(() => {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = null;
        }
    }, []);

    /** Reset state to idle */
    const reset = useCallback(() => {
        abortRef.current?.abort();
        abortRef.current = null;
        revokePreview();
        setState(INITIAL_STATE);
    }, [revokePreview]);

    /**
     * Upload a file to Cloudinary via the signed URL flow.
     *
     * @param file - The File to upload
     * @returns    - The Cloudinary delivery URL on success, or null on failure
     */
    const uploadFile = useCallback(
        async (file: File): Promise<string | null> => {
            // Cancel any previous upload
            abortRef.current?.abort();
            revokePreview();

            const MAX_SIZE = 10 * 1024 * 1024; // 10MB
            if (file.size > MAX_SIZE) {
                setState({
                    status: 'error',
                    progress: 0,
                    secureUrl: null,
                    error: 'File size exceeds the 10MB limit.',
                    localPreviewUrl: null,
                });
                return null;
            }

            const controller = new AbortController();
            abortRef.current = controller;

            // Create instant local preview
            const localUrl = URL.createObjectURL(file);
            previewUrlRef.current = localUrl;

            setState({
                status: 'signing',
                progress: 0,
                secureUrl: null,
                error: null,
                localPreviewUrl: localUrl,
            });

            try {
                // ── Step 1: Get a signed upload URL from partlogiq-search ──
                // The backend translates fileName/contentType → provider key/contentType/extension.
                const { data: signed } = await searchApi.post<SignedUrlResponse>(
                    ENDPOINTS.storage.signedUrl,
                    {
                        fileName: file.name,
                        contentType: file.type,
                        module: 'SEARCH',
                    },
                    { signal: controller.signal }
                );

                setState((prev) => ({ ...prev, status: 'uploading' }));

                // ── Step 2: Upload to provider ──
                let deliveryUrl: string;

                if (signed.method === 'POST' && signed.fields) {
                    // Cloudinary-style: multipart POST with signature fields
                    const formData = new FormData();
                    Object.entries(signed.fields).forEach(([k, v]) =>
                        formData.append(k, String(v))
                    );
                    formData.append('file', file);

                    await axios.post(signed.url, formData, {
                        signal: controller.signal,
                        onUploadProgress: (progressEvent) => {
                            const total = progressEvent.total ?? 0;
                            const percent =
                                total > 0
                                    ? Math.round(
                                          (progressEvent.loaded * 100) / total
                                      )
                                    : 0;
                            setState((prev) => ({ ...prev, progress: percent }));
                        },
                    });

                    // Build delivery URL from publicId
                    const cloudinaryBaseUrl =
                        signed.url.split('/v1_1/')[0] +
                        '/v1_1/' +
                        signed.url.split('/v1_1/')[1]?.split('/')[0];
                    deliveryUrl = `${cloudinaryBaseUrl}/image/upload/${signed.publicId}`;
                } else {
                    // Azure/S3-style: PUT raw binary
                    await axios.put(signed.url, file, {
                        headers: { 'Content-Type': file.type, ...signed.headers },
                        signal: controller.signal,
                        onUploadProgress: (progressEvent) => {
                            const total = progressEvent.total ?? 0;
                            const percent =
                                total > 0
                                    ? Math.round(
                                          (progressEvent.loaded * 100) / total
                                      )
                                    : 0;
                            setState((prev) => ({ ...prev, progress: percent }));
                        },
                    });
                    deliveryUrl = signed.url.split('?')[0];
                }

                setState((prev) => ({
                    ...prev,
                    status: 'success',
                    progress: 100,
                    secureUrl: deliveryUrl,
                }));

                return deliveryUrl;
            } catch (err: any) {
                // Don't treat AbortError as an error state
                if (axios.isCancel(err) || err.name === 'AbortError') {
                    setState(INITIAL_STATE);
                    return null;
                }

                const message =
                    err.response?.data?.error ||
                    err.response?.data?.message ||
                    err.message ||
                    'Upload failed. Please try again.';

                setState((prev) => ({
                    ...prev,
                    status: 'error',
                    error: message,
                }));

                return null;
            }
        },
        [revokePreview]
    );

    return { state, uploadFile, reset };
}
