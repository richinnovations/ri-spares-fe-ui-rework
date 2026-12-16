'use client';

// All addresses-tab logic. Adds inline validation (via the shared rules engine)
// and a set-default action backed by customerService.setDefaultAddress.
// NOTE: the backend's default flag is `isDefault` (not `isPrimary`) — confirmed
// from the order delivery-address payload.

import { useState, useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { customerService, type Address } from '@/features/customer/services/customerService';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import * as r from '@/features/shared/validation/rules';
import { validateForm, type Rule } from '@/features/shared/validation/rules';

const text = UI_TEXT.account.addresses;

/**
 * Address row as this tab renders it — the service `Address` plus the optional
 * backend fields the base interface only covers via its index signature.
 */
export interface AddressRecord extends Address {
  addressLine2?: string;
  isDefault?: boolean;
}

// Type alias (not interface) so it gets an implicit index signature and stays
// assignable to the service DTOs and to validateForm's Record<string,string>.
export type AddressFormData = {
  fullName: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
};

export type AddressErrors = Partial<Record<keyof AddressFormData, string>>;

// Free-text country/state here (no Select), so rules stay simple: presence +
// loose formats. Messages are inline; move them into UI_TEXT if you prefer.
const addressRules: Record<string, Rule[]> = {
  fullName: [r.required('Full name is required'), r.minLength(2, 'Enter the full name')],
  addressLine1: [r.required('Street address is required')],
  city: [r.required('City is required')],
  state: [r.required('State / Province is required')],
  postalCode: [
    r.required('Postal code is required'),
    r.pattern(/^[A-Za-z0-9\s-]{3,10}$/, 'Enter a valid postal code'),
  ],
  country: [r.required('Country is required')],
  phone: [
    r.required('Phone number is required'),
    r.pattern(/^[+]?[\d\s()-]{7,15}$/, 'Enter a valid phone number'),
  ],
};

const EMPTY_FORM: AddressFormData = {
  fullName: '',
  addressLine1: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  phone: '',
};

export function useAddressesList() {
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form + validation state
  const [formData, setFormData] = useState<AddressFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [attempted, setAttempted] = useState(false);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const list = await customerService.getAddresses();
      setAddresses(list as AddressRecord[]);
    } catch (err) {
      console.error('[FetchAddresses Error]', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // After the first failed submit, re-check on every keystroke. The modal calls
  // setFormData directly, so watching formData keeps validation live without
  // changing any of the modal's onChange handlers.
  useEffect(() => {
    if (attempted) {
      setErrors(validateForm(formData as Record<string, string>, addressRules));
    }
  }, [formData, attempted]);

  const handleOpenModal = (address: AddressRecord | null = null) => {
    setErrors({});
    setAttempted(false);
    if (address) {
      setSelectedAddress(address);
      setFormData({
        fullName: address.fullName || '',
        addressLine1: address.addressLine1 || '',
        city: address.city || '',
        state: address.state || '',
        postalCode: address.postalCode || '',
        country: address.country || 'India',
        phone: address.phone || '',
      });
    } else {
      setSelectedAddress(null);
      setFormData(EMPTY_FORM);
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    setAttempted(true);
    const found = validateForm(formData as Record<string, string>, addressRules);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return; // block the network call on invalid input
    }

    setSubmitting(true);
    try {
      if (selectedAddress) {
        await customerService.updateAddress(selectedAddress.id, formData);
      } else {
        await customerService.createAddress(formData);
      }
      setShowModal(false);
      fetchAddresses();
    } catch (err) {
      console.error('[SaveAddress Error]', err);
      notifications.show({ title: text.errors.title, message: text.errors.save, color: 'red' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(text.confirmDelete)) return;
    try {
      await customerService.deleteAddress(id);
      fetchAddresses();
    } catch (err) {
      console.error('[DeleteAddress Error]', err);
      notifications.show({ title: text.errors.title, message: text.errors.delete, color: 'red' });
    }
  };

  const handleSetDefault = async (id: string) => {
    // Optimistic flip so the badge moves immediately; refetch reconciles.
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    try {
      await customerService.setDefaultAddress(id);
      fetchAddresses();
    } catch (err) {
      console.error('[SetDefault Error]', err);
      notifications.show({
        title: text.errors.title,
        message: 'Could not set default address',
        color: 'red',
      });
      fetchAddresses(); // roll back to server truth
    }
  };

  return {
    addresses,
    loading,
    showModal,
    selectedAddress,
    submitting,
    formData,
    setFormData,
    errors,
    handleOpenModal,
    handleSubmit,
    handleDelete,
    handleSetDefault,
    closeModal: () => setShowModal(false),
  };
}