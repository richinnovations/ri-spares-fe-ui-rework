// The Smart-Search validation strip rendered above SmartDropdown: three entity pills
// (Make / Model / Part) reflecting the gate's lexicon hits — upgraded to named values
// once the resolver responds — plus a tone-coded guidance line. Purely presentational;
// all data comes from useHeroSearch's gateFeedback (built by utils/gateFeedback.ts).

import { Tag, Icon, type IconName } from '@/components/ui';
import type { FeedbackEntity, GateFeedback } from '@/features/search/types/dropdown.types';
import classes from './GateFeedbackBar.module.scss';

const ENTITY_LABEL: Record<FeedbackEntity, string> = {
  make: 'Make',
  model: 'Model',
  part: 'Part',
};

const TONE_ICON: Record<GateFeedback['tone'], IconName> = {
  success: 'checkCircle',
  info: 'info',
  warning: 'warning',
};

export interface GateFeedbackBarProps {
  feedback: GateFeedback;
}

export function GateFeedbackBar({ feedback }: GateFeedbackBarProps) {
  return (
    <div className={classes.root}>
      <div className={classes.chips}>
        {feedback.items.map((item) => (
          <Tag
            key={item.entity}
            label={item.value ? `${ENTITY_LABEL[item.entity]}: ${item.value}` : ENTITY_LABEL[item.entity]}
            tone={item.recognized ? 'success' : 'neutral'}
            leftIcon={item.recognized ? 'check' : undefined}
            className={item.recognized ? classes.chip : `${classes.chip} ${classes.chipMuted}`}
          />
        ))}
      </div>
      <p className={`${classes.guidance} ${classes[feedback.tone]}`} role="status" aria-live="polite">
        <Icon name={TONE_ICON[feedback.tone]} size="sm" />
        <span>{feedback.guidance}</span>
      </p>
    </div>
  );
}
