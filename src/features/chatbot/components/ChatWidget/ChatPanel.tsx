'use client';

// The expanded chat panel: header, scrollable message list (with empty-state
// suggestion chips), and the input row. Auto-scrolls to the newest message.
// Presentational — everything comes in via props from ChatWidget/useChatbot.

import { useEffect, useRef } from 'react';
import { Surface, Icon } from '@/components/ui';
import type { ChatMessage } from '../../types/chat.types';
import { MessageBubble } from './MessageBubble';
import { TypingDots } from './TypingDots';
import { ChatInput } from './ChatInput';
import classes from './ChatWidget.module.scss';

interface ChatPanelProps {
  messages: ChatMessage[];
  greeting: string;
  suggestions: readonly string[];
  sending: boolean;
  hasMessages: boolean;
  onSend: (text: string) => void;
  onClose: () => void;
}

export function ChatPanel({
  messages,
  greeting,
  suggestions,
  sending,
  hasMessages,
  onSend,
  onClose,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  return (
    <Surface
      radius="xl"
      shadow
      withBorder
      padding="none"
      className={classes.panel}
      role="dialog"
      aria-label="Vehicle assistant"
    >
      <header className={classes.header}>
        <span className={classes.avatar}>
          <Icon name="carSide" size="sm" />
        </span>
        <div className={classes.headerText}>
          <p className={classes.headerTitle}>Vehicle Assistant</p>
          <p className={classes.headerSub}>Ask about models &amp; parts</p>
        </div>
        <button type="button" className={classes.iconBtn} aria-label="Close" onClick={onClose}>
          <Icon name="close" size="sm" />
        </button>
      </header>

      <div className={classes.messages} ref={scrollRef}>
        {!hasMessages && (
          <div className={classes.empty}>
            <p className={classes.greeting}>{greeting}</p>
            <div className={classes.chips}>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={classes.chip}
                  onClick={() => onSend(s)}
                  disabled={sending}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) =>
          m.status === 'sending' ? (
            <TypingDots key={m.id} />
          ) : (
            <MessageBubble key={m.id} message={m} />
          ),
        )}
      </div>

      <ChatInput sending={sending} onSend={onSend} />
    </Surface>
  );
}
