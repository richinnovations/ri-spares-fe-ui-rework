// Types for the landing-page automotive chat assistant. The widget talks to the
// apresolver `/chat/v1/ask` endpoint (see chatbotService), which is constrained
// to automotive topics and returns a short plain-text answer.

export type ChatRole = 'user' | 'assistant';

/** One turn in the rolling history sent to the backend for multi-turn context. */
export interface ChatTurn {
  role: ChatRole;
  content: string;
}

export type ChatMessageStatus = 'sending' | 'done' | 'error';

/** A message rendered in the widget (has a client id + transient status). */
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  status: ChatMessageStatus;
  /** Set on assistant replies that were declined as off-topic. */
  refused?: boolean;
}

export interface ChatRequest {
  message: string;
  history: ChatTurn[];
  clientId?: string;
}

export interface ChatResponse {
  answer: string;
  refused: boolean;
}
