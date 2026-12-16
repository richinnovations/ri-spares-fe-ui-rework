'use client';

import { useRef, useState } from 'react';

export interface Brand {
  name: string;
  logo: string;
}

const MOCK_BRANDS: Brand[] = [
  { name: 'Audi', logo: '/brands/audi.png' },
  { name: 'BMW', logo: '/brands/bmw.png' },
  { name: 'Ford', logo: '/brands/ford.png' },
  { name: 'Honda', logo: '/brands/honda.png' },
  { name: 'Toyota', logo: '/brands/toyota.png' },
  { name: 'Volkswagen', logo: '/brands/volkswagen.png' },
  { name: 'Volvo', logo: '/brands/volvo.png' },
  { name: 'Land Rover', logo: '/brands/land-rover.png' },
  { name: 'Mercedes-Benz', logo: '/brands/mercedes-benz.png' },
  { name: 'Nissan', logo: '/brands/nissan.png' },
  { name: 'Porsche', logo: '/brands/porsche.png' },
  { name: 'Lexus', logo: '/brands/lexus.png' },
  { name: 'Jeep', logo: '/brands/jeep.png' },
  { name: 'Hyundai', logo: '/brands/hyundai.png' },
  { name: 'Kia', logo: '/brands/kia.png' },
];

export function useBrandSection() {
  const viewportRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () =>
    viewportRef.current?.scrollTo({
      left: viewportRef.current.scrollLeft - 300,
      behavior: 'smooth',
    });

  const scrollRight = () =>
    viewportRef.current?.scrollTo({
      left: viewportRef.current.scrollLeft + 300,
      behavior: 'smooth',
    });

  // Missing/broken logo files fall back to a generic car glyph instead of a broken image.
  const [failedLogos, setFailedLogos] = useState<ReadonlySet<string>>(new Set());

  const onLogoError = (name: string) =>
    setFailedLogos((prev) => new Set(prev).add(name));

  const hasLogo = (brand: Brand) => !failedLogos.has(brand.name);

  return { brands: MOCK_BRANDS, viewportRef, scrollLeft, scrollRight, hasLogo, onLogoError };
}
