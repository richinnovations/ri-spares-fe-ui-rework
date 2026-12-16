'use client';

// All chatbot logic lives here (the components are presentational). Holds the
// open/closed state and the in-memory message list, and drives a TanStack
// useMutation that posts to apresolver. On send we optimistically append the
// user message plus a "typing" placeholder, then swap the placeholder for the
// answer (or an inline error). Failures stay inside the widget via
// `meta.suppressGlobalError` — no global toast.

import { useCallback, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { chatbotService } from '../services/chatbotService';
import type { ChatMessage, ChatTurn } from '../types/chat.types';

/** Prior turns to send for context (backend also trims to its own cap). */
const HISTORY_LIMIT = 6;

const GREETING = 'Hi! Ask me anything about vehicles, models, or parts.';

export const SUGGESTIONS = [
  'Brake pads for a 2015 Honda Civic?',
  'Is a 1.7 engine in the Alfa Romeo 33?',
  'What oil filter fits a VW Golf 1.6 TDI?',
] as const;

const ERROR_TEXT = "Sorry, I couldn't reach the assistant. Please try again.";

let seq = 0;
const nextId = (): string => `msg-${(seq += 1)}`;

export function useChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Stable per-session id so the backend's per-client rate limit tracks this tab.
  // Generated lazily on first send (never during render, to keep render pure).
  const clientId = useRef<string>('');
  const getClientId = useCallback(() => {
    if (!clientId.current) {
      clientId.current = `web-${Math.random().toString(36).slice(2, 10)}`;
    }
    return clientId.current;
  }, []);

  const mutation = useMutation({
    mutationFn: (vars: { message: string; history: ChatTurn[] }) =>
      chatbotService.ask({ ...vars, clientId: getClientId() }),
    meta: { suppressGlobalError: true },
  });

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || mutation.isPending) return;

      const history: ChatTurn[] = messages
        .filter((m) => m.status === 'done')
        .slice(-HISTORY_LIMIT)
        .map((m) => ({ role: m.role, content: m.content }));

      const userMsg: ChatMessage = { id: nextId(), role: 'user', content: text, status: 'done' };
      const pendingId = nextId();
      const pending: ChatMessage = { id: pendingId, role: 'assistant', content: '', status: 'sending' };
      setMessages((prev) => [...prev, userMsg, pending]);

      mutation.mutate(
        { message: text, history },
        {
          onSuccess: (res) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === pendingId
                  ? { ...m, content: res.answer, status: 'done', refused: res.refused }
                  : m,
              ),
            );
          },
          onError: () => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === pendingId ? { ...m, content: ERROR_TEXT, status: 'error' } : m,
              ),
            );
          },
        },
      );
    },
    [messages, mutation],
  );

  const toggle = useCallback(() => setOpen((o) => !o), []);
  const close = useCallback(() => setOpen(false), []);

  return {
    open,
    toggle,
    close,
    messages,
    greeting: GREETING,
    suggestions: SUGGESTIONS,
    send,
    sending: mutation.isPending,
    hasMessages: messages.length > 0,
  };
}
