'use client';

import { Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { UseAddVehicleFlow } from '../useAddVehicleFlow';
import styles from '../AddVehicleModal.module.scss';

const text = UI_TEXT.account.garage.addFlow.method;

export function MethodStep({ flow }: { flow: UseAddVehicleFlow }) {
  const options = [
    { icon: 'barcode', title: text.vinTitle, hint: text.vinHint, onPick: flow.chooseVin },
    { icon: 'search', title: text.resolveTitle, hint: text.resolveHint, onPick: flow.chooseResolve },
    { icon: 'pencil', title: text.manualTitle, hint: text.manualHint, onPick: flow.chooseManual },
  ] as const;

  return (
    <div className={styles.stack}>
      <p className={styles.prompt}>{text.prompt}</p>
      <ul className={styles.methodList}>
        {options.map((option) => (
          <li key={option.title}>
            <button type="button" className={styles.methodOption} onClick={option.onPick}>
              <Icon name={option.icon} size="md" />
              <span className={styles.methodText}>
                <span className={styles.methodTitle}>{option.title}</span>
                <span className={styles.methodHint}>{option.hint}</span>
              </span>
              <Icon name="chevronRight" size="sm" className={styles.methodChevron} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
