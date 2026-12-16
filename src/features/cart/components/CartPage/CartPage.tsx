'use client';

import { Container } from '@mantine/core';
import { Alert, Button, GearLoader, Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { CartStepper } from './CartStepper';
import { CartItemRow } from './CartItemRow';
import { CartSummary } from './CartSummary';
import { CartLockedState } from './CartLockedState';
import { StockExceedModal } from './StockExceedModal';
import { QuoteResultModal } from './QuoteResultModal';
import { useCartPage } from './useCartPage';
import styles from './CartPage.module.scss';

const text = UI_TEXT.cart;

export default function CartPage() {
  const vm = useCartPage();

  if (vm.authLoading) {
    return (
      <div className={styles.loadingWrap}>
        <GearLoader size="lg" label={text.title} />
      </div>
    );
  }

  if (!vm.isLoggedIn) {
    return <CartLockedState onGoHome={vm.goHome} onLogIn={vm.goLogin} />;
  }

  return (
    <div className={styles.page}>
      <Container size="lg" className={styles.container}>
        <CartStepper />

        <div className={styles.layout}>
          <section className={styles.itemsPanel} aria-label={text.title}>
            <header className={styles.itemsHeader}>
              <h1 className={styles.pageTitle}>{text.title}</h1>
              <span className={styles.itemsCount}>
                {vm.items.length} {text.itemsCount}
              </span>
            </header>

            {vm.items.length === 0 ? (
              <div className={styles.empty}>
                <p className={styles.emptyText}>{text.empty.message}</p>
                <Button variant="secondary" onClick={vm.goHome}>
                  {text.empty.continueShopping}
                </Button>
              </div>
            ) : (
              <>
                <div className={styles.columns} aria-hidden>
                  <span>{text.columns.product}</span>
                  <span className={styles.columnCenter}>{text.columns.quantity}</span>
                  <span className={styles.columnEnd}>{text.columns.totalPrice}</span>
                </div>

                {vm.inStockItems.map((item) => (
                  <CartItemRow
                    key={item.id}
                    item={item}
                    outOfStock={false}
                    onUpdateQuantity={vm.handleUpdateQuantity}
                    onRemove={vm.handleRemoveItem}
                  />
                ))}

                {vm.outOfStockItems.length > 0 && (
                  <>
                    <div className={styles.oosDivider}>
                      <Icon name="warning" size="sm" />
                      <span>
                        {text.oos.dividerLabel} ({vm.outOfStockItems.length})
                      </span>
                    </div>
                    <Alert tone="warning" className={styles.oosBanner}>
                      {text.oos.banner}
                    </Alert>
                    {vm.outOfStockItems.map((item) => (
                      <CartItemRow
                        key={item.id}
                        item={item}
                        outOfStock
                        onUpdateQuantity={vm.handleUpdateQuantity}
                        onRemove={vm.handleRemoveItem}
                      />
                    ))}
                  </>
                )}

                <div className={styles.continueRow}>
                  <Button variant="secondary" onClick={vm.goHome}>
                    {text.empty.continueShopping}
                  </Button>
                </div>
              </>
            )}
          </section>

          <CartSummary
            subtotal={vm.inStockSubtotal}
            deliveryFee={vm.inStockDeliveryFee}
            total={vm.inStockTotal}
            inStockCount={vm.inStockItems.length}
            totalCount={vm.items.length}
            allOutOfStock={vm.outOfStockItems.length > 0 && vm.inStockItems.length === 0}
            quoteLoading={vm.quoteLoading}
            onCheckout={vm.goCheckout}
            onRequestQuote={vm.handleRequestQuote}
          />
        </div>
      </Container>

      <StockExceedModal
        state={vm.stockConfirm}
        onAccept={vm.handleAcceptStockExceed}
        onCancel={vm.handleCancelStockExceed}
      />
      <QuoteResultModal
        opened={vm.quoteModalOpen}
        success={vm.quoteSuccess}
        error={vm.quoteError}
        onClose={vm.closeQuoteModal}
        onRetry={() => {
          vm.closeQuoteModal();
          void vm.handleRequestQuote();
        }}
      />
    </div>
  );
}
