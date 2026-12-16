'use client';

// Quotes / RFQs account tab — presentational only. All state, fetching and the
// cart/checkout flows live in useQuotesList.

import { Fragment } from 'react';
import { Button, GearLoader, Icon, Surface, Table, Tabs, Tag, type TabItem } from '@/components/ui';
import { formatAmount, quoteStatusTone } from '@/features/quote/utils/quote.utils';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import QuoteDetailsPanel from './QuoteDetailsPanel';
import { isInStock, useQuotesList } from './useQuotesList';
import styles from './QuotesList.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';

const text = UI_TEXT.account.quotes;

export default function QuotesList() {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const {
        loading,
        counts,
        visibleQuotes,
        activeTab,
        expandedQuoteId,
        cartingQuoteId,
        canBuyNow,
        toggleExpand,
        handleTabChange,
        handleGoToCart,
        handleBuyNow,
    } = useQuotesList();

    if (loading) {
        return (
            <div className={styles.loading}>
                <GearLoader size="lg" />
            </div>
        );
    }

    const tabItems: TabItem[] = [
        { value: 'all', label: ar ? 'الكل' : text.tabs.all, count: counts.all },
        { value: 'in-stock', label: ar ? 'متوفر' : text.tabs.inStock, count: counts.inStock },
        { value: 'out-of-stock', label: ar ? 'غير متوفر' : text.tabs.outOfStock, count: counts.outOfStock },
    ];

    const emptyMessage =
        activeTab === 'all'
            ? (ar ? 'لم تطلب أي عروض أسعار بعد.' : text.empty.all)
            : activeTab === 'in-stock'
                ? (ar ? 'لا توجد عروض متوفرة.' : text.empty.inStock)
                : (ar ? 'لا توجد عروض غير متوفرة.' : text.empty.outOfStock);

    return (
        <div className={styles.root}>
            <h2 className={styles.title}>{ar ? 'عروض الأسعار' : text.title}</h2>

            <Tabs items={tabItems} value={activeTab} onChange={handleTabChange} />

            {visibleQuotes.length === 0 ? (
                <Surface withBorder radius="lg" padding="lg">
                    <div className={styles.empty}>
                        <Icon name="fileInvoice" size="lg" className={styles.emptyIcon} />
                        <p className={styles.emptyTitle}>{ar ? 'لا توجد عروض أسعار' : text.empty.title}</p>
                        <p className={styles.emptyMessage}>{emptyMessage}</p>
                    </div>
                </Surface>
            ) : (
                <Table ariaLabel={ar ? 'عروض الأسعار' : text.title}>
                    <thead>
                        <tr>
                            <th>{ar ? 'رقم العرض' : text.table.quoteNumber}</th>
                            <th>{ar ? 'المبلغ الإجمالي' : text.table.totalAmount}</th>
                            <th>{ar ? 'الحالة' : text.table.status}</th>
                            <th>{ar ? 'التاريخ' : text.table.date}</th>
                            <th>{ar ? 'الإجراء' : text.table.action}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibleQuotes.map((q) => {
                            const isExpanded = expandedQuoteId === q.id;
                            return (
                                <Fragment key={q.id}>
                                    <tr>
                                        <td className={styles.quoteNumber}>{q.quoteNumber}</td>
                                        <td className={styles.amount}>{formatAmount(q)}</td>
                                        <td>
                                            <Tag label={q.status} tone={quoteStatusTone(q.status)} />
                                        </td>
                                        <td className={styles.date}>
                                            {new Date(q.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <Button
                                                variant="icon"
                                                className={styles.expandButton}
                                                aria-label={isExpanded ? text.hideDetails : text.viewDetails}
                                                onClick={() => toggleExpand(q.id)}
                                            >
                                                <Icon name={isExpanded ? 'eyeSlash' : 'eye'} size="sm" />
                                            </Button>
                                        </td>
                                    </tr>

                                    {isExpanded && (
                                        <tr>
                                            <td colSpan={5} className={styles.detailsCell}>
                                                <QuoteDetailsPanel
                                                    quote={q}
                                                    inStock={isInStock(q)}
                                                    canBuyNow={canBuyNow(q)}
                                                    isCarting={cartingQuoteId === q.id}
                                                    disableCart={
                                                        cartingQuoteId !== null &&
                                                        cartingQuoteId !== q.id
                                                    }
                                                    onBuyNow={() => handleBuyNow(q)}
                                                    onGoToCart={() => handleGoToCart(q)}
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            );
                        })}
                    </tbody>
                </Table>
            )}
        </div>
    );
}
