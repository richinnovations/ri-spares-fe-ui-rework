'use client';

// Expandable details panel for a single quote — presentational only.
// All derived values come from useQuoteDetailsPanel; actions arrive via props.

import { Alert, Button, DetailItem, Surface, Table, Tag } from '@/components/ui';
import type { QuoteItem } from '@/features/quote/types/quote.types';
import { fmtDate, quoteStatusTone } from '@/features/quote/utils/quote.utils';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useQuoteDetailsPanel } from './useQuoteDetailsPanel';
import styles from './QuoteDetailsPanel.module.scss';

const text = UI_TEXT.account.quotes.details;

export interface QuoteDetailsPanelProps {
    quote: QuoteItem;
    inStock: boolean;
    canBuyNow: boolean;
    isCarting: boolean;
    disableCart: boolean;
    onBuyNow: () => void;
    onGoToCart: () => void;
}

export default function QuoteDetailsPanel({
    quote,
    inStock,
    canBuyNow,
    isCarting,
    disableCart,
    onBuyNow,
    onGoToCart,
}: QuoteDetailsPanelProps) {
    const {
        lineItems,
        fmt,
        isFinalized,
        pricedItems,
        unpricedItems,
        distinctSuppliers,
        subtotal,
        totalQuantity,
    } = useQuoteDetailsPanel(quote);

    return (
        <div className={styles.root}>
            <Surface withBorder radius="base" padding="md">
                <h4 className={styles.sectionTitle}>{text.quoteInformation}</h4>
                <div className={styles.grid}>
                    <DetailItem
                        direction="column"
                        label={text.fields.status}
                        value={<Tag label={quote.status} tone={quoteStatusTone(quote.status)} />}
                    />
                    <DetailItem direction="column" label={text.fields.scenario} value={quote.scenario ?? '—'} />
                    <DetailItem direction="column" label={text.fields.created} value={fmtDate(quote.createdAt)} />
                    <DetailItem direction="column" label={text.fields.expires} value={fmtDate(quote.expiresAt)} />
                    <DetailItem direction="column" label={text.fields.delivered} value={fmtDate(quote.deliveredAt)} />
                    <DetailItem
                        direction="column"
                        label={text.fields.notification}
                        value={quote.notificationChannel ?? '—'}
                    />
                </div>
            </Surface>

            {lineItems.length > 0 && (
                <Surface withBorder radius="base" padding="md">
                    <div className={styles.lineItemsHeader}>
                        <h4 className={styles.sectionTitle}>{text.lineItems}</h4>
                        <Tag label={text.itemCount(lineItems.length)} tone="neutral" />
                    </div>
                    <Table ariaLabel={text.lineItems}>
                        <thead>
                            <tr>
                                <th>{text.lineTable.partNumber}</th>
                                <th>{text.lineTable.partName}</th>
                                <th>{text.lineTable.brand}</th>
                                <th>{text.lineTable.qty}</th>
                                <th>{isFinalized ? text.lineTable.finalPrice : text.lineTable.price}</th>
                                <th>{text.lineTable.supplier}</th>
                                <th>{text.lineTable.subtotal}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {lineItems.map((li) => {
                                const partNumber =
                                    li.catalogItem?.partNumber ?? li.quotedPart?.partNumber ?? '—';
                                const partName =
                                    li.catalogItem?.partName ?? li.quotedPart?.partName ?? '—';
                                const brand = li.quotedPart?.brand ?? '—';
                                const price = li.effectiveFinalPrice;
                                const lineSubtotal =
                                    price != null ? price * (li.quantity ?? 0) : null;

                                return (
                                    <tr key={li.id}>
                                        <td className={styles.strongCell}>{partNumber}</td>
                                        <td>{partName}</td>
                                        <td className={styles.mutedCell}>{brand}</td>
                                        <td>{li.quantity ?? '—'}</td>
                                        <td>{fmt(price)}</td>
                                        <td className={styles.mutedCell}>
                                            {li.effectiveSupplier?.businessName ?? '—'}
                                        </td>
                                        <td className={styles.strongCell}>{fmt(lineSubtotal)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </Table>
                </Surface>
            )}

            {isFinalized && pricedItems.length > 0 && (
                <Surface withBorder radius="base" padding="md">
                    <h4 className={styles.sectionTitle}>{text.finalPricing}</h4>
                    <div className={styles.grid}>
                        <DetailItem
                            direction="column"
                            label={
                                distinctSuppliers.length === 1
                                    ? text.selectedSupplier
                                    : text.selectedSuppliers
                            }
                            value={
                                distinctSuppliers.length > 0
                                    ? distinctSuppliers.map((s) => s.businessName ?? '—').join(', ')
                                    : '—'
                            }
                        />
                        <DetailItem
                            direction="column"
                            label={text.totalQuantity}
                            value={text.units(totalQuantity)}
                        />
                        <DetailItem
                            direction="column"
                            label={text.totalValue}
                            value={<span className={styles.totalValue}>{fmt(subtotal)}</span>}
                        />
                    </div>
                </Surface>
            )}

            <Surface withBorder radius="base" padding="md">
                <h4 className={styles.sectionTitle}>{text.quoteSummary}</h4>
                <div className={styles.summary}>
                    <div className={styles.summaryRow}>
                        <span className={styles.summaryLabel}>{text.subtotal}</span>
                        <span>{fmt(subtotal > 0 ? subtotal : null)}</span>
                    </div>
                    {unpricedItems.length > 0 && (
                        <div className={styles.summaryRow}>
                            <span className={styles.summaryLabel}>{text.pendingPricing}</span>
                            <span className={styles.summaryLabel}>
                                {text.itemCount(unpricedItems.length)}
                            </span>
                        </div>
                    )}
                    <hr className={styles.divider} />
                    <div className={styles.summaryRow}>
                        <span className={styles.grandTotalLabel}>{text.grandTotal}</span>
                        <span className={styles.grandTotalValue}>{fmt(quote.finalTotal)}</span>
                    </div>
                </div>
            </Surface>

            {quote.adminNotes && (
                <Alert tone="warning">
                    <p className={styles.alertTitle}>{text.adminNoteTitle}</p>
                    <p className={styles.alertText}>{quote.adminNotes}</p>
                </Alert>
            )}

            {inStock && (
                <Alert tone="info">
                    <p className={styles.alertTitle}>{text.inStockTitle}</p>
                    <div className={styles.alertActions}>
                        <p className={styles.alertText}>{text.inStockMessage}</p>
                        <Button
                            variant="primary"
                            leftIcon="cart"
                            loading={isCarting}
                            disabled={disableCart}
                            onClick={onGoToCart}
                        >
                            {text.goToCart}
                        </Button>
                    </div>
                </Alert>
            )}

            {canBuyNow && (
                <div className={styles.buyRow}>
                    <Button variant="primary" leftIcon="cart" onClick={onBuyNow}>
                        {text.buyNow}
                    </Button>
                </div>
            )}
        </div>
    );
}
