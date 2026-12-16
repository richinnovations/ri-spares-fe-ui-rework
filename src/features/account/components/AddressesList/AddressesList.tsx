'use client';

// Addresses tab — presentational only. All behavior lives in useAddressesList.

import { Button, GearLoader, Icon, Table, Tag } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import AddressFormModal from './AddressFormModal';
import { useAddressesList } from './useAddressesList';
import styles from './AddressesList.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.account.addresses;

export default function AddressesList() {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  const {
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
    closeModal,
  } = useAddressesList();

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <h2 className={styles.title}>{ar ? 'عناويني' : text.title}</h2>
        <Button variant="primary" leftIcon="plus" onClick={() => handleOpenModal()}>
          {ar ? 'إضافة عنوان' : text.addCta}
        </Button>
      </div>

      {loading ? (
        <div className={styles.loadingWrap}>
          <GearLoader label={ar ? 'عناويني' : text.title} />
        </div>
      ) : addresses.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyText}>{ar ? 'لا توجد عناوين. أضف عنواناً جديداً للبدء.' : text.empty}</p>
        </div>
      ) : (
        <Table ariaLabel={ar ? 'عناويني' : text.title} className={styles.table}>
          <thead>
            <tr>
              <th>{ar ? 'الاسم' : text.table.name}</th>
              <th>{ar ? 'العنوان' : text.table.address}</th>
              <th>{ar ? 'الهاتف' : text.table.phone}</th>
              <th className={styles.actionsHead}>{ar ? 'الإجراءات' : text.table.actions}</th>
            </tr>
          </thead>
          <tbody>
            {addresses.map((addr) => (
              <tr key={addr.id}>
                <td>
                  <span className={styles.nameCell}>
                    {addr.fullName}
                    {addr.isDefault && <Tag tone="primary" label={ar ? 'الافتراضي' : text.primaryBadge} />}
                  </span>
                </td>
                <td>
                  <p className={styles.addressLine}>
                    {addr.addressLine1}
                    {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                  </p>
                  <p className={styles.addressMeta}>
                    {addr.city}, {addr.state} {addr.postalCode}
                  </p>
                </td>
                <td>{addr.phone || text.phoneFallback}</td>
                <td>
                  <span className={styles.actions}>
                    {!addr.isDefault && (
                      <Button
                        variant="icon"
                        aria-label={ar ? 'تعيين كافتراضي' : text.setDefaultAction}
                        onClick={() => handleSetDefault(addr.id)}
                      >
                        <Icon name="star" size="sm" />
                      </Button>
                    )}
                    <Button
                      variant="icon"
                      className={styles.editButton}
                      aria-label={ar ? 'تعديل' : text.editAction}
                      onClick={() => handleOpenModal(addr)}
                    >
                      <Icon name="pencil" size="sm" />
                    </Button>
                    <Button
                      variant="icon"
                      className={styles.deleteButton}
                      aria-label={ar ? 'حذف' : text.deleteAction}
                      onClick={() => handleDelete(addr.id)}
                    >
                      <Icon name="trash" size="sm" />
                    </Button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <AddressFormModal
        opened={showModal}
        isEdit={!!selectedAddress}
        formData={formData}
        setFormData={setFormData}
        errors={errors}
        submitting={submitting}
        onSubmit={handleSubmit}
        onClose={closeModal}
      />
    </div>
  );
}