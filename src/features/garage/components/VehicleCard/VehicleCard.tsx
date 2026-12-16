'use client';

// One garage vehicle: image, identity, verification badge, specs, actions.
// "Search parts" appears only for TecDoc-resolved vehicles (it settles the
// search via the vc param — a free-text row has nothing to settle).

import Link from 'next/link';
import { Button, Icon, Surface, Thumb } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useVehicleImage } from '@/features/shared/hooks/useVehicleImage';
import { VerificationBadge } from '../VerificationBadge';
import { garageVehicleSearchHref } from '../../utils/garageVehicleContext';
import type { GarageVehicle } from '../../types/garage.types';
import styles from './VehicleCard.module.scss';

const text = UI_TEXT.account.garage;

export interface VehicleCardProps {
  vehicle: GarageVehicle;
  onDelete: (id: string) => void;
  onVerifyNow: (id: string) => void;
  verifying: boolean;
}

export default function VehicleCard({
  vehicle,
  onDelete,
  onVerifyNow,
  verifying,
}: VehicleCardProps) {
  const { data: imageLookup } = useVehicleImage(vehicle.makerName, vehicle.modelSeriesName);
  const searchHref = garageVehicleSearchHref(vehicle);
  const name = [vehicle.makerName, vehicle.modelSeriesName, vehicle.variantDisplay]
    .filter(Boolean)
    .join(' ');

  const specs: Array<{ label: string; value: string }> = [
    { label: text.card.specs.make, value: vehicle.makerName },
    { label: text.card.specs.model, value: vehicle.modelSeriesName },
    ...(vehicle.variantDisplay
      ? [{ label: text.card.specs.variant, value: vehicle.variantDisplay }]
      : []),
    { label: text.card.specs.year, value: String(vehicle.year) },
    ...(vehicle.vinNumber ? [{ label: text.card.specs.vin, value: vehicle.vinNumber }] : []),
    ...(vehicle.fuelType ? [{ label: text.card.specs.fuel, value: vehicle.fuelType }] : []),
  ];

  return (
    <Surface withBorder padding="lg" className={styles.card}>
      <div className={styles.cardBody}>
        <Thumb
          src={vehicle.imageUrl ?? imageLookup?.image_url}
          alt={name}
          fallbackIcon="car"
          iconSize="lg"
          radius="lg"
          className={styles.vehicleIcon}
        />
        <div className={styles.details}>
          <h3 className={styles.vehicleName}>{name}</h3>
          <VerificationBadge
            status={vehicle.verificationStatus}
            onVerifyNow={() => onVerifyNow(vehicle.id)}
            verifying={verifying}
          />
          {specs.map((spec) => (
            <p key={spec.label} className={styles.spec}>
              <span className={styles.specLabel}>{spec.label}</span> {spec.value}
            </p>
          ))}
          {searchHref && (
            <Link href={searchHref} className={styles.searchLink}>
              <Icon name="search" size="sm" />
              {text.card.searchPartsCta}
            </Link>
          )}
        </div>
      </div>

      <Button
        variant="icon"
        className={styles.deleteButton}
        aria-label={text.deleteAria}
        onClick={() => onDelete(vehicle.id)}
      >
        <Icon name="trash" size="sm" />
      </Button>
    </Surface>
  );
}
