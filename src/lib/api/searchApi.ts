// src/lib/api/searchApi.ts
//
// Back-compat shim. The app now has a single axios instance (client.ts); `searchApi` is the
// search preset (partlogiq-search: x-tenant-id + optional customer token, guest-friendly,
// no 401 redirect). Prefer importing `searchApi` from '@/lib/api/client' in new code.

import { searchApi } from './client';

export default searchApi;
