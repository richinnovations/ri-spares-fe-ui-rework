'use client';

// Floating automotive assistant, anchored bottom-right of the landing page.
// Collapsed = a labelled FAB; expanded = a compact chat panel above it. All
// state/logic comes from useChatbot; this component is layout only.

import { Icon } from '@/components/ui';
import { useChatbot } from '../../hooks/useChatbot';
import { ChatPanel } from './ChatPanel';
import classes from './ChatWidget.module.scss';

export function ChatWidget() {
  const chat = useChatbot();

  return (
    <div className={classes.wrapper}>
      {chat.open && (
        <ChatPanel
          messages={chat.messages}
          greeting={chat.greeting}
          suggestions={chat.suggestions}
          sending={chat.sending}
          hasMessages={chat.hasMessages}
          onSend={chat.send}
          onClose={chat.close}
        />
      )}

      <button
        type="button"
        className={classes.launcher}
        aria-label={chat.open ? 'Close vehicle assistant' : 'Open vehicle assistant'}
        aria-expanded={chat.open}
        onClick={chat.toggle}
      >
        <Icon name={chat.open ? 'close' : 'commentDots'} size="lg" />
        {!chat.open && <span className={classes.launcherLabel}>Any queries about your vehicle?</span>}
      </button>
    </div>
  );
}
