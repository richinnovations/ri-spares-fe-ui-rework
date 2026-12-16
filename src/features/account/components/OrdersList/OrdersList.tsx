'use client';

import { Accordion, Modal } from '@mantine/core';
import { Button, GearLoader, Icon, Select, Surface, TextInput } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { OrderRow } from './OrderRow';
import { CancelOrderView, useCancelOrder } from './CancelOrderView';
import { ReturnWizard, useReturnWizard } from './ReturnWizard';
import { useOrdersList } from './useOrdersList';
import styles from './OrdersList.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.account.orders;

export default function OrdersList() {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const vm = useOrdersList();
    // Cancel/return hooks live at this level (not inside the sub-views) so
    // their state survives the sub-view unmounting — legacy parity.
    const cancel = useCancelOrder({
        selectedOrder: vm.selectedOrderForCancel,
        setOrders: vm.setOrders,
        onClose: () => vm.setSelectedOrderForCancel(null),
    });
    const wizard = useReturnWizard({
        onClose: () => vm.setSelectedOrderForReturn(null),
    });

    if (vm.selectedOrderForCancel) {
        return (
            <CancelOrderView
                order={vm.selectedOrderForCancel}
                cancelReason={cancel.cancelReason}
                onReasonChange={cancel.setCancelReason}
                loading={cancel.loadingCancel}
                onKeepOrder={() => vm.setSelectedOrderForCancel(null)}
                onConfirmCancel={cancel.handleConfirmCancel}
            />
        );
    }

    if (vm.selectedOrderForReturn) {
        return <ReturnWizard order={vm.selectedOrderForReturn} wizard={wizard} />;
    }

    if (vm.loadingOrders) {
        return (
            <div className={styles.loadingWrap}>
                <GearLoader size="lg" label={ar ? 'كل الطلبات' : text.title} />
            </div>
        );
    }

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <h1 className={styles.title}>{ar ? 'كل الطلبات' : text.title}</h1>
                <TextInput
                    label={ar ? 'بحث' : text.searchLabel}
                    placeholder={ar ? 'ابحث برقم الطلب أو القطعة' : text.searchPlaceholder}
                    value={vm.searchQuery}
                    onChange={(e) => vm.setSearchQuery(e.currentTarget.value)}
                    rightSlot={<Icon name="search" size="sm" />}
                    className={styles.search}
                />
            </header>

            <div className={styles.filters}>
                <Select
                    ariaLabel={ar ? 'تصفية حسب المركبة' : text.filters.garagePlaceholder}
                    placeholder={ar ? 'تصفية حسب المركبة' : text.filters.garagePlaceholder}
                    options={[
                        { value: 'all', label: text.filters.allVehicles },
                        ...vm.vehicles.map((v) => ({
                            value: v.id,
                            label: [v.makerName, v.modelSeriesName, v.variantDisplay].filter(Boolean).join(' '),
                        })),
                    ]}
                    value={vm.vehicleFilter ?? ''}
                    onChange={(value) => vm.setVehicleFilter(value || null)}
                    className={styles.vehicleFilter}
                />
                <Select
                    ariaLabel={ar ? 'التاريخ' : text.filters.datePlaceholder}
                    options={[
                        { value: '', label: text.filters.datePlaceholder },
                        ...text.filters.dateOptions.map((option) => ({ value: option, label: option })),
                    ]}
                    value={vm.dateFilter ?? ''}
                    onChange={(value) => vm.setDateFilter(value || null)}
                    className={styles.smallFilter}
                />
                <Select
                    ariaLabel={ar ? 'الحالة' : text.filters.statusPlaceholder}
                    options={[
                        { value: '', label: text.filters.statusPlaceholder },
                        ...text.filters.statusOptions.map((option) => ({ value: option, label: option })),
                    ]}
                    value={vm.statusFilter ?? ''}
                    onChange={(value) => vm.setStatusFilter(value || null)}
                    className={styles.smallFilter}
                />
            </div>

            {vm.filteredOrders.length === 0 ? (
                <Surface withBorder padding="lg" className={styles.empty}>
                    <p className={styles.emptyText}>{ar ? 'لا توجد طلبات.' : text.empty}</p>
                </Surface>
            ) : (
                <Accordion
                    onChange={vm.handleExpandOrder}
                    classNames={{
                        root: styles.accordion,
                        chevron: styles.accordionChevron,
                        label: styles.accordionLabel,
                    }}
                >
                    {vm.filteredOrders.map((order, idx) => (
                        <OrderRow
                            key={order.id || idx}
                            order={order}
                            index={idx}
                            onCancel={vm.setSelectedOrderForCancel}
                            onReturn={vm.setSelectedOrderForReturn}
                        />
                    ))}
                </Accordion>
            )}

            <Modal
                opened={cancel.successModal.open}
                onClose={cancel.closeSuccessModal}
                title={text.successModal.title}
                centered
                classNames={{
                    content: styles.modalContent,
                    header: styles.modalHeader,
                    title: styles.modalTitle,
                    body: styles.modalBody,
                }}
            >
                <div className={styles.modalStack}>
                    <span className={styles.modalIcon}>
                        <Icon name="check" size="lg" />
                    </span>
                    <p className={styles.modalMessage}>{cancel.successModal.message}</p>
                    <Button variant="primary" fullWidth onClick={cancel.closeSuccessModal}>
                        {text.successModal.close}
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
