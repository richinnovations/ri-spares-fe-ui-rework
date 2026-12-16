'use client';

import { useState, useEffect, useCallback, useRef, type RefObject } from 'react';
import { usePathname } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCartItemsCount } from '@/store/modules/cart/slice';
import {
  fetchGarage,
  resetGarage,
  selectGarageStatus,
  selectGarageVehicles,
} from '@/features/garage/store/garageSlice';
import {
  garageVehicleLabel,
  garageVehicleSearchHref,
} from '@/features/garage/utils/garageVehicleContext';
import { getSession } from '@/lib/api/auth';

/** A garage vehicle projected for the dropdown: label + optional settled-search link. */
export interface GarageVehicle {
  id: string;
  label: string;
  /** `/search?...&vc=` when the vehicle is TecDoc-resolved; null for free-text rows. */
  searchHref: string | null;
}

export interface UseNavbar {
  /** Hide the customer navbar on auth / supplier / admin routes. */
  isHidden: boolean;
  /** On the landing page the navbar overlays the hero image as a translucent bar. */
  isHome: boolean;
  cartCount: number;
  isLoggedIn: boolean;
  garageVehicles: GarageVehicle[];
  garageOpen: boolean;
  toggleGarage: () => void;
  closeGarage: () => void;
  /** Attach to the garage wrapper so outside-clicks close the dropdown. */
  garageRef: RefObject<HTMLDivElement | null>;
  /** Cart/account are gated behind auth — when logged out these point at login. */
  cartHref: string;
  accountHref: string;
  loginHref: string;
}

// Routes that render their own chrome — the customer navbar must not appear there.
const HIDDEN_PREFIXES = ['/auth', '/supplier', '/admin'];

export function useNavbar(): UseNavbar {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector(selectCartItemsCount);
  const vehicles = useAppSelector(selectGarageVehicles);
  const garageStatus = useAppSelector(selectGarageStatus);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [garageOpen, setGarageOpen] = useState(false);
  const garageRef = useRef<HTMLDivElement | null>(null);

  // Re-read the customer session and collapse the dropdown whenever the route changes.
  useEffect(() => {
    const { loggedIn } = getSession('customer');
    setIsLoggedIn(loggedIn);
    setGarageOpen(false);
  }, [pathname]);

  // Load the garage once per login; drop it on logout so another account's
  // vehicles never linger in the dropdown.
  useEffect(() => {
    if (isLoggedIn && garageStatus === 'idle') {
      dispatch(fetchGarage());
    } else if (!isLoggedIn && garageStatus !== 'idle') {
      dispatch(resetGarage());
    }
  }, [isLoggedIn, garageStatus, dispatch]);

  // Close the garage dropdown when clicking outside of it.
  useEffect(() => {
    if (!garageOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (garageRef.current && !garageRef.current.contains(event.target as Node)) {
        setGarageOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [garageOpen]);

  const toggleGarage = useCallback(() => setGarageOpen((open) => !open), []);
  const closeGarage = useCallback(() => setGarageOpen(false), []);

  const isHidden = HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix));
  const isHome = pathname === '/';

  const garageVehicles: GarageVehicle[] = vehicles.map((v) => ({
    id: v.id,
    label: garageVehicleLabel(v),
    searchHref: garageVehicleSearchHref(v),
  }));

  // Garage, cart, and account are member features. When logged out, cart/account send
  // the user to login (returning to the intended page afterwards via ?redirect=), and
  // the garage dropdown shows a login prompt instead of vehicles.
  const loginHref = '/auth/login';
  const cartHref = isLoggedIn ? '/cart' : `${loginHref}?redirect=/cart`;
  const accountHref = isLoggedIn ? '/account' : `${loginHref}?redirect=/account`;

  return {
    isHidden,
    isHome,
    cartCount,
    isLoggedIn,
    garageVehicles,
    garageOpen,
    toggleGarage,
    closeGarage,
    garageRef,
    cartHref,
    accountHref,
    loginHref,
  };
}
