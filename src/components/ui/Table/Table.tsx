import type { ReactNode } from 'react';
import classes from './Table.module.scss';

export interface TableProps {
  /** Semantic table content: <thead>/<tbody>/<tr>/<th>/<td>. */
  children: ReactNode;
  /** Accessible table description. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Tokenized semantic table. Consumers compose plain <thead>/<tbody> rows;
 * the wrapper provides horizontal scrolling on small screens and the
 * design-system header/border/hover treatment.
 */
export function Table({ children, ariaLabel, className }: TableProps) {
  return (
    <div className={`${classes.scroll} ${className ?? ''}`.trim()}>
      <table className={classes.table} aria-label={ariaLabel}>
        {children}
      </table>
    </div>
  );
}
