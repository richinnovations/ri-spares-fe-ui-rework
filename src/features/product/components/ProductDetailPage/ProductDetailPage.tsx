'use client';

import { Container } from '@mantine/core';
import { Alert, Button, GearLoader } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { ProductGallery } from './ProductGallery';
import { ProductSummary } from './ProductSummary';
import { FitmentCheck } from './FitmentCheck';
import { CompatibleVehiclesPanel } from './CompatibleVehiclesPanel';
import { TechnicalSpecsPanel } from './TechnicalSpecsPanel';
import { RelatedProductsRail } from './RelatedProductsRail';
import { useProductDetailPage } from './useProductDetailPage';
import styles from './ProductDetailPage.module.scss';

export interface ProductDetailPageProps {
  id: string;
}

const text = UI_TEXT.productDetails;
const listingText = UI_TEXT.searchResults.listing;

export default function ProductDetailPage({ id }: ProductDetailPageProps) {
  const vm = useProductDetailPage(id);

  if (vm.isPending) {
    return (
      <div className={styles.stateWrap}>
        <GearLoader size="lg" label={text.loading} />
      </div>
    );
  }

  if (vm.isError || !vm.normalized) {
    return (
      <Container size="xl">
        <div className={styles.stateWrap}>
          <Alert tone="error">{text.errors.notFound}</Alert>
          <Button variant="secondary" onClick={vm.goBack}>
            {text.errors.back}
          </Button>
        </div>
      </Container>
    );
  }

  const product = vm.normalized;

  return (
    <Container size="xl" className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.galleryCol}>
          <ProductGallery
            images={product.allImages}
            title={product.title}
            categoryImage={vm.categoryImage}
          />
        </div>
        <div className={styles.summaryCol}>
          <ProductSummary
            product={product}
            isFavorite={vm.isFavorite}
            onToggleFavorite={vm.toggleFavorite}
            onAddToCart={vm.addHeroToCart}
          />
          <FitmentCheck
            partNumber={product.partNo}
            compatibility={product.compatibility}
            vehicleContext={product.vehicleContext}
            inputRef={vm.fitmentInputRef}
          />
        </div>
      </div>

      <div className={styles.panels}>
        <CompatibleVehiclesPanel
          compatByMake={product.compatByMake}
          onCheckCompatibility={vm.focusFitment}
        />
        <TechnicalSpecsPanel
          partNo={product.partNo}
          brandName={product.brandName}
          specRows={product.specRows}
          interchanges={product.interchanges}
        />
      </div>

      <RelatedProductsRail
        items={vm.relatedItems}
        loading={vm.relatedLoading}
        onOpen={vm.openCard}
        onAddToCart={vm.addToCart}
      />

      {vm.toast && (
        <div className={styles.toast} role="status">
          <div className={styles.toastBody}>
            <span className={styles.toastTitle}>
              {listingText.addedToCart.replace('{title}', vm.toast.title)}
            </span>
            {vm.toast.hint && <span className={styles.toastHint}>{vm.toast.hint}</span>}
          </div>
          <button type="button" className={styles.toastClose} onClick={vm.dismissToast} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
    </Container>
  );
}
