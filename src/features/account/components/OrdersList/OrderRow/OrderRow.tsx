'use client';

import { Accordion } from '@mantine/core';
import { Button, DetailItem, Tag } from '@/components/ui';
import { PartThumb } from '@/features/shared/components/PartThumb';
import { orderStatusLabel, orderStatusTone } from '@/features/account/utils/orderStatus';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { CustomerOrder, OrderLineItem } from '@/features/order/types/order.types';
import styles from './OrderRow.module.scss';

const text = UI_TEXT.account.orders;

export interface OrderRowProps {
    order: CustomerOrder;
    index: number;
    onCancel: (order: CustomerOrder) => void;
    onReturn: (order: CustomerOrder) => void;
}

/**
 * One expandable order row (Mantine Accordion.Item). The Return/Cancel
 * actions render as role="button" spans because they live INSIDE
 * Accordion.Control (a real <button>) — nesting native buttons is invalid
 * HTML; the legacy component used `component="div"` for the same reason.
 */
export function OrderRow({ order, index, onCancel, onReturn }: OrderRowProps) {
    const lineItems: OrderLineItem[] = (order.quote?.lineItems && order.quote.lineItems.length > 0)
        ? order.quote.lineItems
        : (order.orderItems || []);
    const status = (order.orderStatus || order.status || 'PENDING').toUpperCase();
    const idText = order.orderNumber || `#${order.id?.slice(-8).toUpperCase()}`;

    const canReturn = status === 'DELIVERED' || status === 'COMPLETED';
    const canCancel = ['IN PROGRESS', 'IN_PROGRESS', 'PENDING', 'PLACED', 'CONFIRMED'].includes(status);

    return (
        <Accordion.Item value={order.id || String(index)} className={styles.item}>
            <Accordion.Control className={styles.control}>
                <div className={styles.headerGrid}>
                    <DetailItem
                        direction="column"
                        label={text.row.orderId}
                        value={idText}
                        className={styles.headerCell}
                    />
                    <DetailItem
                        direction="column"
                        label={text.row.datePlaced}
                        value={order.createdAt ? new Date(order.createdAt).toLocaleDateString() : text.row.dateFallback}
                        className={styles.headerCell}
                    />
                    <DetailItem
                        direction="column"
                        label={text.row.status}
                        value={<Tag tone={orderStatusTone(status)} label={orderStatusLabel(status)} />}
                        className={styles.headerCell}
                    />
                    <DetailItem
                        direction="column"
                        label={text.row.totalAmount}
                        value={`$${Number(order.totalAmount || 0).toFixed(2)} (${lineItems.length} ${text.row.productsSuffix})`}
                        className={styles.headerCell}
                    />

                    <div className={styles.headerActions}>
                        <span className={`${styles.rowAction} ${styles.rowActionQuiet}`}>
                            {text.row.viewDetails}
                        </span>
                        {canReturn ? (
                            <span
                                role="button"
                                tabIndex={0}
                                className={styles.rowAction}
                                onClick={(e) => { e.stopPropagation(); onReturn(order); }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onReturn(order);
                                    }
                                }}
                            >
                                {text.row.returnOrder}
                            </span>
                        ) : canCancel && (
                            <span
                                role="button"
                                tabIndex={0}
                                className={styles.rowAction}
                                onClick={(e) => { e.stopPropagation(); onCancel(order); }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onCancel(order);
                                    }
                                }}
                            >
                                {text.row.cancelOrder}
                            </span>
                        )}
                    </div>
                </div>
            </Accordion.Control>

            <Accordion.Panel className={styles.panel}>
                <ul className={styles.itemList}>
                    {lineItems.map((item, i) => {
                        const part = item.catalogItem?.part || item.catalogItem;
                        const itemPrice = item.price || item.unitPrice || item.quotedPrice || 0;
                        return (
                            <li key={i} className={styles.lineItem}>
                                <div className={styles.itemGrid}>
                                    <div className={styles.itemImage}>
                                        {/* Never blank: own image -> category image (by part name) -> box icon. */}
                                        <PartThumb
                                            src={part?.imageUrl}
                                            partName={part?.partName}
                                            alt={part?.partName || ''}
                                            size={100}
                                            iconSize="md"
                                        />
                                    </div>

                                    <div className={styles.itemInfo}>
                                        <p className={styles.itemTitle}>
                                            {part?.partName || text.item.unknownTitle} {part?.brand?.name ? `${text.item.fitsPrefix} ${part.brand.name}` : ''}
                                        </p>
                                        <p className={styles.itemMeta}>{text.item.partNoLabel} {part?.partNumber || text.item.partNoFallback}</p>
                                        <p className={styles.itemMeta}>{text.item.qtyLabel} {item.quantity}</p>
                                        <p className={styles.itemMeta}>{text.item.shippingMethod}</p>
                                    </div>

                                    <div className={styles.itemPricing}>
                                        <p className={styles.itemTotal}>${Number(itemPrice * (item.quantity || 1)).toFixed(2)}</p>
                                        <p className={styles.itemEach}>${Number(itemPrice).toFixed(2)} {text.item.eachSuffix}</p>
                                    </div>
                                </div>

                                <div className={styles.itemFooter}>
                                    <div className={styles.itemStatus}>
                                        {status === 'DELIVERED' ? (
                                            <Tag tone="success" label={text.item.deliveredBadge} />
                                        ) : (
                                            <Tag tone="warning" label={text.item.inProgressBadge} />
                                        )}
                                        <span className={styles.itemStatusNote}>
                                            {status === 'DELIVERED'
                                                ? `${text.item.deliveredOnPrefix} ${order.updatedAt ? new Date(order.updatedAt).toLocaleDateString() : text.item.deliveredOnFallback}`
                                                : text.item.expectedDelivery}
                                        </span>
                                    </div>

                                    <div className={styles.itemActions}>
                                        <Button variant="ghost">{text.item.viewProduct}</Button>
                                        <span className={styles.itemActionsDivider} aria-hidden />
                                        {status === 'DELIVERED' ? (
                                            <Button variant="ghost">{text.item.buyAgain}</Button>
                                        ) : (
                                            <Button variant="ghost" className={styles.dangerAction}>{text.item.cancelItem}</Button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </Accordion.Panel>
        </Accordion.Item>
    );
}
