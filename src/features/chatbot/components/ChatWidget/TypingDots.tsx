// Three-dot "assistant is typing" indicator, shown in place of a pending reply.

import classes from './ChatWidget.module.scss';

export function TypingDots() {
  return (
    <div
      className={`${classes.bubble} ${classes.bubbleBot} ${classes.typing}`}
      aria-label="Assistant is typing"
      role="status"
    >
      <span className={classes.dot} />
      <span className={classes.dot} />
      <span className={classes.dot} />
    </div>
  );
}
