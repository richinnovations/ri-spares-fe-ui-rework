'use client';

import Image from 'next/image';
import { FALLBACK_IMAGE } from '../../../utils/product.utils';
import { useProductGallery } from './useProductGallery';
import styles from './ProductGallery.module.scss';

export interface ProductGalleryProps {
  images: string[];
  title: string;
  /** Self-hosted category image; stands in ahead of the placeholder SVG when
   *  the product has no real image of its own. */
  categoryImage?: string | null;
}

export function ProductGallery({ images, title, categoryImage }: ProductGalleryProps) {
  const { activeImage, setActiveImage, thumbnails } = useProductGallery(images);
  const hasRealActive = !!activeImage && activeImage !== FALLBACK_IMAGE;

  return (
    <div className={styles.root}>
      <div className={styles.mainFrame}>
        <Image
          src={hasRealActive ? activeImage : (categoryImage ?? FALLBACK_IMAGE)}
          alt={title}
          fill
          unoptimized
          sizes="(min-width: 1024px) 55vw, 100vw"
          className={styles.mainImage}
        />
      </div>

      {thumbnails.length > 1 && (
        <div className={styles.thumbs}>
          {thumbnails.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              className={`${styles.thumb} ${src === activeImage ? styles.thumbActive : ''}`.trim()}
              onClick={() => setActiveImage(src)}
              aria-label={`${title} image ${index + 1}`}
              aria-pressed={src === activeImage}
            >
              <Image src={src || FALLBACK_IMAGE} alt="" fill unoptimized sizes="25vw" className={styles.thumbImage} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
