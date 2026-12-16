// A single chat bubble. User messages align right (primary); assistant messages
// align left (primary-container); errored replies get a muted outlined style.

import type { ChatMessage } from '../../types/chat.types';
import classes from './ChatWidget.module.scss';

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  const composed = [
    classes.bubble,
    isUser ? classes.bubbleUser : classes.bubbleBot,
    message.status === 'error' ? classes.bubbleError : '',
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={composed}>{message.content}</div>;
}
