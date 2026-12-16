'use client';

// Add/Edit address modal — presentational. Form state + validation live in
// useAddressesList; this component only renders. Mantine Modal is kept for
// portal/focus-trap/ESC behavior and skinned via SCSS-module classNames.

import type { Dispatch, SetStateAction } from 'react';
import { Modal } from '@mantine/core';
import { Button, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { AddressFormData, AddressErrors } from '../useAddressesList';
import styles from './AddressFormModal.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';


export interface AddressFormModalProps {
  opened: boolean;
  isEdit: boolean;
  formData: AddressFormData;
  setFormData: Dispatch<SetStateAction<AddressFormData>>;
  errors?: AddressErrors;
  submitting: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

export default function AddressFormModal({
  opened,
  isEdit,
  formData,
  setFormData,
  errors = {},
  submitting,
  onSubmit,
  onClose,
}: AddressFormModalProps) {
  const { locale } = useStoreLocale();
  const text = locale === 'ar' ? { ...UI_TEXT.account.addresses.form, editTitle: 'تعديل العنوان', addTitle: 'إضافة عنوان جديد', fullNameLabel: 'الاسم الكامل', fullNamePlaceholder: 'الاسم الكامل', line1Label: 'العنوان', line1Placeholder: 'الشارع ورقم المبنى', cityLabel: 'المدينة', cityPlaceholder: 'المدينة', stateLabel: 'المنطقة', statePlaceholder: 'المنطقة', postalCodeLabel: 'الرمز البريدي', postalCodePlaceholder: 'الرمز البريدي', countryLabel: 'الدولة', countryPlaceholder: 'الدولة', phoneLabel: 'رقم الهاتف', phonePlaceholder: 'رقم الهاتف', cancel: 'إلغاء', saveCta: 'حفظ التغييرات', addCta: 'إضافة عنوان' } : UI_TEXT.account.addresses.form;
  // Nothing to render without form data — prevents a white-screen if the parent
  // opens the modal before formData is wired/initialised.
  if (!formData) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={isEdit ? text.editTitle : text.addTitle}
      centered
      size="md"
      classNames={{ content: styles.content, header: styles.header, body: styles.body }}
    >
      <div className={styles.stack}>
        <TextInput
          label={text.fullNameLabel}
          placeholder={text.fullNamePlaceholder}
          required
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          error={errors.fullName}
        />
        <TextInput
          label={text.line1Label}
          placeholder={text.line1Placeholder}
          required
          value={formData.addressLine1}
          onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
          error={errors.addressLine1}
        />
        <div className={styles.row}>
          <TextInput
            label={text.cityLabel}
            placeholder={text.cityPlaceholder}
            required
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            error={errors.city}
          />
          <TextInput
            label={text.stateLabel}
            placeholder={text.statePlaceholder}
            required
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            error={errors.state}
          />
        </div>
        <div className={styles.row}>
          <TextInput
            label={text.postalCodeLabel}
            placeholder={text.postalCodePlaceholder}
            required
            value={formData.postalCode}
            onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
            error={errors.postalCode}
          />
          <TextInput
            label={text.countryLabel}
            placeholder={text.countryPlaceholder}
            required
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            error={errors.country}
          />
        </div>
        <TextInput
          label={text.phoneLabel}
          placeholder={text.phonePlaceholder}
          required
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          error={errors.phone}
        />

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            {text.cancel}
          </Button>
          <Button variant="primary" onClick={onSubmit} loading={submitting}>
            {isEdit ? text.saveCta : text.addCta}
          </Button>
        </div>
      </div>
    </Modal>
  );  
}