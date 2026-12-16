'use client';

// The message input row: a rounded text field + send button. Enter submits;
// blank/whitespace or an in-flight request is a no-op. Only the field's own
// text is local state (transient form value); all chat logic stays in useChatbot.

import { useState } from 'react';
import { Icon } from '@/components/ui';
import classes from './ChatWidget.module.scss';

/** Matches the backend's chat_max_input_chars cap. */
const MAX_CHARS = 500;

export function ChatInput({
  sending,
  onSend,
}: {
  sending: boolean;
  onSend: (text: string) => void;
}) {
  const [value, setValue] = useState('');

  const submit = () => {
    const text = value.trim();
    if (!text || sending) return;
    onSend(text);
    setValue('');
  };

  return (
    <form
      className={classes.inputRow}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <input
        className={classes.input}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ask about a vehicle or part…"
        maxLength={MAX_CHARS}
        aria-label="Message"
        autoComplete="off"
      />
      <button
        type="submit"
        className={classes.sendBtn}
        aria-label="Send message"
        disabled={sending || !value.trim()}
      >
        <Icon name="paperPlane" size="sm" />
      </button>
    </form>
  );
}
