// Calls the apresolver chat endpoint via the `resolver` axios preset
// (baseURL = NEXT_PUBLIC_RESOLVER_BACKEND_URL, no auth/tenant). Used as the
// mutationFn by useChatbot. apresolver returns the payload directly (not wrapped
// in the server's { success, data } envelope).

import { resolverApi } from '@/lib/api/client';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type { ChatRequest, ChatResponse } from '../types/chat.types';

export const chatbotService = {
  /** Ask a short, automotive-only question → { answer, refused }. */
  ask: async (body: ChatRequest, signal?: AbortSignal): Promise<ChatResponse> => {
    const { data } = await resolverApi.post<ChatResponse>(ENDPOINTS.resolver.chat, body, {
      signal,
    });
    return data;
  },
};
