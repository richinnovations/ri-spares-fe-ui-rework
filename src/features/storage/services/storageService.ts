// src/features/storage/services/storageService.ts
//
// Calls partlogiq-search /storage/signed-url (needs x-tenant-id, hence searchApi).
// Maps contentType → key for backend.

import searchApi from '@/lib/api/searchApi';

export interface SignedUrlResponse {
  signedUrl: string;
  publicUrl: string;
}

function contentTypeToKey(contentType: string): 'FILE_UPLOAD' | 'IMAGE_UPLOAD' {
  const fileTypes = ['application/pdf', 'application/msword'];
  return fileTypes.some((t) => contentType.startsWith(t)) ? 'FILE_UPLOAD' : 'IMAGE_UPLOAD';
}

export async function getSignedUrl(contentType: string): Promise<SignedUrlResponse> {
  const key = contentTypeToKey(contentType);
  const { data } = await searchApi.post<SignedUrlResponse>('/storage/signed-url', { key });
  return data;
}
