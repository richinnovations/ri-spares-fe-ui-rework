import { Icon, type IconName } from '@/components/ui/Icon';
import classes from './EmptyState.module.scss';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/** Token-styled empty/no-results block — the honest replacement for dummy data. */
export function EmptyState({ icon = 'search', title, description, children }: EmptyStateProps) {
  return (
    <div className={classes.root}>
      <span className={classes.iconWrap}>
        <Icon name={icon} size="lg" />
      </span>
      <h3 className={classes.title}>{title}</h3>
      {description && <p className={classes.description}>{description}</p>}
      {children}
    </div>
  );
}
