'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/hooks';
import { addToCartSmart } from '@/store/modules/cart/thunks';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { ListingCard } from '@/features/search/types/listing.types';
import { toPrimaryCard } from '@/features/search/utils/sectioning';
import { usePartImage } from '@/features/shared/hooks/usePartImage';
import { useProductDetail } from '../../hooks/useProductDetail';
import { useRelatedProducts } from '../../hooks/useRelatedProducts';
import { FALLBACK_IMAGE, writeProductHandoff } from '../../utils/product.utils';

interface CartToast {
  title: string;
  hint?: string;
}

/** Page view-model: data, cart, favorite and navigation for the detail route. */
export function useProductDetailPage(id: string) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { product, normalized, isPending, isError } = useProductDetail(id);
  const related = useRelatedProducts(product, normalized?.partNo ?? '', normalized?.brandName ?? '');

  const heroCard: ListingCard | null = useMemo(
    () => (product ? toPrimaryCard(product, 'exact') : null),
    [product],
  );

  // Category image stands in for the gallery when the product has no real
  // image (allImages then only holds the placeholder SVG). Never-blank chain:
  // category image (exact generic article -> assembly group -> 'parts') -> SVG.
  const hasRealImage = (normalized?.allImages ?? []).some((src) => src && src !== FALLBACK_IMAGE);
  const partImage = usePartImage({
    genericArticleId: product?.genericArticleId ?? null,
    partName: normalized?.title,
    enabled: !!normalized && !hasRealImage,
  });
  const categoryImage = hasRealImage ? null : (partImage.data?.image_url ?? null);

  // Local-only favorite (no wishlist backend yet) — mirrors the legacy bookmark.
  const [isFavorite, setIsFavorite] = useState(false);
  const toggleFavorite = useCallback(() => setIsFavorite((f) => !f), []);

  const [toast, setToast] = useState<CartToast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const addToCart = useCallback(
    async (card: ListingCard) => {
      const result = await dispatch(addToCartSmart(card));
      if (addToCartSmart.fulfilled.match(result) && result.payload === 'added') {
        // OOS adds get the quote hint — the cart's Request-a-Quote path prices them.
        setToast({
          title: card.title,
          hint: card.inStock ? undefined : UI_TEXT.searchResults.listing.addedOosHint,
        });
        clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), card.inStock ? 3000 : 5000);
      }
      if (addToCartSmart.rejected.match(result) && result.payload) {
        setToast(null);
      }
      return result;
    },
    [dispatch],
  );

  const addHeroToCart = useCallback(() => {
    if (heroCard) void addToCart(heroCard);
  }, [heroCard, addToCart]);

  // Rail card → its own detail page, via the same session handoff the listing uses.
  const openCard = useCallback(
    (card: ListingCard) => {
      const nextId = writeProductHandoff(card.source, normalized?.vehicleContext ?? null);
      if (nextId) router.push(`/product/${nextId}`);
    },
    [router, normalized?.vehicleContext],
  );

  const goBack = useCallback(() => router.back(), [router]);

  // Compatible-vehicles CTA scrolls to and focuses the fitment input.
  const fitmentInputRef = useRef<HTMLInputElement>(null);
  const focusFitment = useCallback(() => {
    fitmentInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    fitmentInputRef.current?.focus({ preventScroll: true });
  }, []);

  return {
    normalized,
    categoryImage,
    isPending: isPending && !product,
    isError: isError || (!isPending && !normalized),
    relatedItems: related.items,
    relatedLoading: related.isPending,
    isFavorite,
    toggleFavorite,
    toast,
    dismissToast,
    addToCart,
    addHeroToCart,
    openCard,
    goBack,
    fitmentInputRef,
    focusFitment,
  };
}
