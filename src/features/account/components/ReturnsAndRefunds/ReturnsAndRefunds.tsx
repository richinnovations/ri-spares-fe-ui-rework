'use client';

import { DetailItem, GearLoader, Icon, Tag } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useReturnsAndRefunds, type RefundDetails } from './useReturnsAndRefunds';
import styles from './ReturnsAndRefunds.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.account.returns;

export default function ReturnsAndRefunds() {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
    const { orders, loading, refundStatuses } = useReturnsAndRefunds();

    if (loading) {
        return (
            <div className={styles.loading}>
                <GearLoader />
            </div>
        );
    }

    return (
        <div className={styles.root}>
            <h2 className={styles.title}>{ar ? 'الإرجاع والاسترداد' : text.title}</h2>

            {orders.length === 0 ? (
                <div className={styles.empty}>{ar ? 'لا توجد طلبات إرجاع أو استرداد.' : text.empty}</div>
            ) : (
                <ul className={styles.list}>
                    {orders.map((order, idx) => {
                        const idText = order.orderNumber || `#${order.id?.slice(-8).toUpperCase()}`;
                        const refundDetails: Partial<RefundDetails> = refundStatuses[order.id || order.orderId || ''] || {};
                        const statusTone = refundDetails.status?.includes('PROCESSED') ? 'success' : 'warning';
                        const amountText = `$${Number(refundDetails.amount || order.totalAmount || 0).toFixed(2)}`;

                        return (
                            <li key={order.id || idx} className={styles.item}>
                                <details className={styles.details}>
                                    <summary className={styles.summary}>
                                        <span className={styles.summaryCell}>
                                            <span className={styles.summaryLabel}>{ar ? 'رقم الطلب' : text.orderIdLabel}</span>
                                            <span className={styles.orderId}>{idText}</span>
                                        </span>
                                        <span className={styles.summaryCell}>
                                            <span className={styles.summaryLabel}>{ar ? 'حالة الاسترداد' : text.refundStatusLabel}</span>
                                            <Tag
                                                tone={statusTone}
                                                label={refundDetails.status || refundDetails.message || text.processingFallback}
                                            />
                                        </span>
                                        <span className={styles.summaryCell}>
                                            <span className={styles.summaryLabel}>{ar ? 'مبلغ الاسترداد' : text.refundAmountLabel}</span>
                                            <span className={styles.amount}>{amountText}</span>
                                        </span>
                                        <span className={styles.chevron}>
                                            <Icon name="chevronDown" size="sm" />
                                        </span>
                                    </summary>

                                    <div className={styles.panel}>
                                        <h3 className={styles.panelTitle}>{ar ? 'تفاصيل الاسترداد' : text.detailsTitle}</h3>
                                        <div className={styles.panelGrid}>
                                            <DetailItem
                                                direction="column"
                                                label={text.statusLabel}
                                                value={refundDetails.status || text.statusFallback}
                                            />
                                            <DetailItem
                                                direction="column"
                                                label={text.paymentIdLabel}
                                                value={refundDetails.paymentId || refundDetails.id || text.paymentIdFallback}
                                            />
                                            <DetailItem
                                                direction="column"
                                                label={text.amountLabel}
                                                value={amountText}
                                            />
                                            <DetailItem
                                                direction="column"
                                                label={text.processedAtLabel}
                                                value={refundDetails.createdAt ? new Date(refundDetails.createdAt).toLocaleString() : text.processedAtFallback}
                                            />
                                        </div>
                                    </div>
                                </details>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
