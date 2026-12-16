'use client';

import { useState } from 'react';

/** Active-image selection for the gallery; resets when the image set changes. */
export function useProductGallery(images: string[]) {
  const [activeImage, setActiveImage] = useState(images[0] ?? '');

  // Reset on a new image set ("adjust state during render" — no effect,
  // no cascading re-render; same pattern as useProductListing).
  const [prevImages, setPrevImages] = useState(images);
  if (prevImages !== images) {
    setPrevImages(images);
    setActiveImage(images[0] ?? '');
  }

  const thumbnails = images.slice(0, 4);

  return { activeImage, setActiveImage, thumbnails };
}
