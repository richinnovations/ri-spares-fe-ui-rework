'use client';

// Guided add-vehicle modal — a thin shell that renders the current step of
// useAddVehicleFlow. Mantine Modal is kept for portal/focus-trap/ESC behavior
// and skinned via SCSS-module classNames (same pattern as the address modal).

import { Modal } from '@mantine/core';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useAddVehicleFlow } from './useAddVehicleFlow';
import { MethodStep } from './steps/MethodStep';
import { VinStep } from './steps/VinStep';
import { ResolveStep } from './steps/ResolveStep';
import { ManualStep } from './steps/ManualStep';
import { ConfirmStep } from './steps/ConfirmStep';
import styles from './AddVehicleModal.module.scss';

const text = UI_TEXT.account.garage.addFlow;

export interface AddVehicleModalProps {
  opened: boolean;
  onClose: () => void;
}

export default function AddVehicleModal({ opened, onClose }: AddVehicleModalProps) {
  const flow = useAddVehicleFlow(onClose);

  return (
    <Modal
      opened={opened}
      onClose={flow.close}
      title={text.title}
      size="md"
      classNames={{ content: styles.content, header: styles.header, body: styles.body }}
    >
      {flow.step === 'method' && <MethodStep flow={flow} />}
      {flow.step === 'vin' && <VinStep flow={flow} />}
      {flow.step === 'resolve' && <ResolveStep flow={flow} />}
      {flow.step === 'manual' && <ManualStep flow={flow} />}
      {flow.step === 'confirm' && <ConfirmStep flow={flow} />}
    </Modal>
  );
}
