'use client';

import { Radio } from '@mantine/core';
import { Button, Surface, Table } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { CustomerOrder } from '@/features/order/types/order.types';
import styles from './CancelOrderView.module.scss';

const text = UI_TEXT.account.orders.cancel;

export interface CancelOrderViewProps {
    order: CustomerOrder;
    cancelReason: string;
    onReasonChange: (value: string) => void;
    loading: boolean;
    onKeepOrder: () => void;
    onConfirmCancel: () => void;
}

/** Full-tab confirmation view shown when an order is selected for cancellation. */
export function CancelOrderView({
    order,
    cancelReason,
    onReasonChange,
    loading,
    onKeepOrder,
    onConfirmCancel,
}: CancelOrderViewProps) {
    return (
        <div className={styles.root}>
            <h2 className={styles.title}>{text.title}</h2>

            <Surface withBorder padding="lg" radius="lg" className={styles.card}>
                <p className={styles.prompt}>{text.confirmPrompt}</p>

                <Table ariaLabel={text.title}>
                    <thead>
                        <tr>
                            <th>{text.table.productId}</th>
                            <th>{text.table.total}</th>
                            <th>{text.table.orderNumber}</th>
                            <th>{text.table.returnTerm}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className={styles.strongCell}>{order.id}</td>
                            <td>{order.total || order.totalAmount}</td>
                            <td>{order.orderNumber || text.orderNumberFallback}</td>
                            <td>{text.returnTermValue}</td>
                        </tr>
                    </tbody>
                </Table>

                <Radio.Group
                    label={text.reasonLabel}
                    value={cancelReason}
                    onChange={onReasonChange}
                    classNames={{ label: styles.groupLabel }}
                >
                    <div className={styles.radioStack}>
                        {text.reasons.map((reason) => (
                            <Radio
                                key={reason}
                                value={reason}
                                label={reason}
                                classNames={{
                                    root: styles.radioRoot,
                                    radio: styles.radioInput,
                                    label: styles.radioLabel,
                                }}
                            />
                        ))}
                    </div>
                </Radio.Group>

                <div className={styles.refundBlock}>
                    <p className={styles.refundHeading}>{text.refundHeading}</p>
                    <p className={styles.refundNote}>{text.refundNote}</p>
                </div>

                <div className={styles.actions}>
                    <Button variant="secondary" onClick={onKeepOrder} disabled={loading}>
                        {text.keepOrder}
                    </Button>
                    <Button variant="primary" onClick={onConfirmCancel} loading={loading}>
                        {text.confirmCancel}
                    </Button>
                </div>
            </Surface>
        </div>
    );
}
