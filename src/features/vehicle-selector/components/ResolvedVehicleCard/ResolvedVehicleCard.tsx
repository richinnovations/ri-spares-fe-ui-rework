'use client';

// Summary card for the vehicle settled by the cascade: image, title, spec tags,
// Change (back to cascade) and Save-to-garage actions. Logic in useResolvedVehicleCard.

import Link from 'next/link';
import { Alert, Button, Surface, Tag, Thumb } from '@/components/ui';
import { useResolvedVehicleCard } from '../../hooks/useResolvedVehicleCard';
import type { SelectedVehicle } from '../../types/vehicleSelector.types';
import styles from './ResolvedVehicleCard.module.scss';

export interface ResolvedVehicleCardProps {
  vehicle: SelectedVehicle;
  onChange: () => void;
}

export function ResolvedVehicleCard({ vehicle, onChange }: ResolvedVehicleCardProps) {
  const card = useResolvedVehicleCard(vehicle);

  return (
    <Surface padding="md" radius="lg" withBorder className={styles.card}>
      <div className={styles.identity}>
        <Thumb src={card.imageUrl} alt={card.title} size={72} fallbackIcon="car" radius="lg" />
        <div className={styles.titleBlock}>
          <h3 className={styles.title}>{card.title}</h3>
          <div className={styles.tags}>
            {card.specTags.map((tag) => (
              <Tag key={tag} label={tag} size="sm" />
            ))}
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" leftIcon="sync" onClick={onChange}>
          Change vehicle
        </Button>
        <Button
          variant="primary"
          leftIcon={card.saveState === 'saved' ? 'check' : 'plus'}
          onClick={card.save}
          loading={card.saveState === 'saving'}
          disabled={!card.canSave}
        >
          {card.saveState === 'saved' ? 'Saved to garage' : 'Save to garage'}
        </Button>
      </div>

      {card.saveState === 'duplicate' && <Alert tone="info">This vehicle is already in your garage.</Alert>}
      {card.saveState === 'error' && <Alert tone="error">Could not save the vehicle. Please try again.</Alert>}
      {card.saveState === 'signedOut' && (
        <Alert tone="info">
          <Link href={card.loginPath} className={styles.loginLink}>
            Sign in
          </Link>{' '}
          to save vehicles to your garage.
        </Alert>
      )}
    </Surface>
  );
}
