'use client';

// Garage tab logic: reads the shared garage slice, owns the add-modal
// disclosure, delete confirmation and per-vehicle re-verification state.

import { useCallback, useEffect, useState } from 'react';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import {
  deleteGarageVehicle,
  fetchGarage,
  selectGarageError,
  selectGarageStatus,
  selectGarageVehicles,
  verifyGarageVehicle,
} from '../../store/garageSlice';

const text = UI_TEXT.account.garage;

export function useGarageTab() {
  const dispatch = useAppDispatch();
  const vehicles = useAppSelector(selectGarageVehicles);
  const status = useAppSelector(selectGarageStatus);
  const error = useAppSelector(selectGarageError);
  const [opened, { open, close }] = useDisclosure(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchGarage());
  }, [status, dispatch]);

  const handleDelete = useCallback(
    async (id: string) => {
      if (!window.confirm(text.confirmDelete)) return;
      try {
        await dispatch(deleteGarageVehicle(id)).unwrap();
      } catch {
        notifications.show({ color: 'red', title: text.errors.title, message: text.errors.delete });
      }
    },
    [dispatch],
  );

  const handleVerifyNow = useCallback(
    async (id: string) => {
      setVerifyingId(id);
      try {
        await dispatch(verifyGarageVehicle(id)).unwrap();
      } catch {
        notifications.show({ color: 'red', title: text.errors.title, message: text.errors.addFallback });
      } finally {
        setVerifyingId(null);
      }
    },
    [dispatch],
  );

  return {
    vehicles,
    loading: status === 'idle' || status === 'loading',
    error,
    opened,
    openAdd: open,
    closeAdd: close,
    verifyingId,
    handleDelete,
    handleVerifyNow,
  };
}
