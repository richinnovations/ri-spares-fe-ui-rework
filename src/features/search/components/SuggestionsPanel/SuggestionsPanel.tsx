'use client';

import { Surface, Icon } from '@/components/ui';
import classes from './SuggestionsPanel.module.scss';

export interface SuggestionsPanelProps {
  suggestions: string[];
  loading?: boolean;
  onPick: (suggestion: string) => void;
}

export function SuggestionsPanel({ suggestions, loading = false, onPick }: SuggestionsPanelProps) {
  const hasResults = suggestions.length > 0;

  return (
    <Surface withBorder shadow padding="sm" radius="lg" className={classes.root}>
      <p className={classes.label}>Suggestions for you</p>
      {hasResults ? (
        <ul className={classes.list}>
          {suggestions.map((suggestion) => (
            <li key={suggestion}>
              <button type="button" className={classes.row} onClick={() => onPick(suggestion)}>
                <Icon name="search" size="sm" className={classes.rowIcon} />
                <span className={classes.rowText}>{suggestion}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={classes.empty}>{loading ? 'Searching…' : 'No suggestions yet — keep typing.'}</p>
      )}
    </Surface>
  );
}
