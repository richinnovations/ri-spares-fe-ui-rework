// src/lib/api/mainApi.ts
//
// Back-compat shim. The app now has a single axios instance (client.ts); `mainApi` is the
// `serverApi` preset (partlogiq-server: module-scoped token + 401 redirect). Prefer
// importing `serverApi` from '@/lib/api/client' in new code.

import { serverApi } from './client';

export default serverApi;
