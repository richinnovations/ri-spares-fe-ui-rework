/** Keys accepted by the backend storage API */
export type StorageUploadKey = 'IMAGE_UPLOAD' | 'FILE_UPLOAD';

/** Signed URL response from the backend storage service */
export interface SignedUrlResponse {
    url: string;
    method: 'POST' | 'PUT';
    fields: Record<string, string>;
    headers: Record<string, string>;
    publicId: string;
    expiresAt: number;
}

/** Cloudinary upload response (fields we use) */
export interface CloudinaryUploadResponse {
    secure_url: string;
    public_id: string;
    resource_type: string;
    format: string;
    bytes: number;
    width?: number;
    height?: number;
}

/** Upload lifecycle status */
export type UploadStatus = 'idle' | 'signing' | 'uploading' | 'success' | 'error';

/** Reactive state exposed by the upload hook */
export interface UploadState {
    status: UploadStatus;
    /** Progress percentage 0-100 */
    progress: number;
    /** The final Cloudinary URL after successful upload */
    secureUrl: string | null;
    /** Error message if upload failed */
    error: string | null;
    /** Local object URL for instant preview before upload completes */
    localPreviewUrl: string | null;
}
