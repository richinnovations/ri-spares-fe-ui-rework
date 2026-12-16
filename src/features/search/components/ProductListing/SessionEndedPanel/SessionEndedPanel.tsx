import { Alert, Button } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { EmptyState } from '../EmptyState';
import type { AiAssistInfo } from '../../../types/searchTypes';
import classes from './SessionEndedPanel.module.scss';

const text = UI_TEXT.searchResults.sessionEnded;

export interface SessionEndedPanelProps {
  /** Server's terminal message; falls back to the standard copy when absent. */
  message: string | null;
  aiAssist: AiAssistInfo | null;
  onStartNew: () => void;
}

/**
 * Terminal panel for SESSION_ENDED: the server closed the search session after
 * the round cap. Presentational only — the reset lives in useProductListing.
 */
export function SessionEndedPanel({ message, aiAssist, onStartNew }: SessionEndedPanelProps) {
  const assistFailed = !!aiAssist?.llmTried && !aiAssist.llmHelped;

  return (
    <div className={classes.root}>
      <EmptyState icon="search" title={text.title} description={message ?? text.desc}>
        {assistFailed && (
          <Alert tone="info" className={classes.assistNote}>
            {text.assistFailed}
          </Alert>
        )}
        <Button variant="primary" leftIcon="sync" onClick={onStartNew} className={classes.cta}>
          {text.cta}
        </Button>
      </EmptyState>
    </div>
  );
}
