'use client';

// Garage tab — presentational. All behavior lives in useGarageTab.

import { Alert, Button, GearLoader } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { AddVehicleModal } from '../AddVehicleModal';
import { VehicleCard } from '../VehicleCard';
import { useGarageTab } from './useGarageTab';
import styles from './GarageTab.module.scss';

const text = UI_TEXT.account.garage;

export default function GarageTab() {
  const {
    vehicles,
    loading,
    error,
    opened,
    openAdd,
    closeAdd,
    verifyingId,
    handleDelete,
    handleVerifyNow,
  } = useGarageTab();

  if (loading) {
    return (
      <div className={styles.loadingWrap}>
        <GearLoader label={text.title} />
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <h2 className={styles.title}>{text.title}</h2>

      <div className={styles.list}>
        {error && <Alert tone="error">{error}</Alert>}
        {!error && vehicles.length === 0 && <p className={styles.empty}>{text.empty}</p>}

        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            onDelete={handleDelete}
            onVerifyNow={handleVerifyNow}
            verifying={verifyingId === vehicle.id}
          />
        ))}

        <Button variant="primary" leftIcon="car" className={styles.addButton} onClick={openAdd}>
          {text.addCta}
        </Button>
      </div>

      <AddVehicleModal opened={opened} onClose={closeAdd} />
    </div>
  );
}
