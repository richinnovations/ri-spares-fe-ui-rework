'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useNavbar } from './useNavbar';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
import classes from './Navbar.module.scss';

const garageText = UI_TEXT.navbar.garage;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { locale, setLocale } = useStoreLocale();
  const ar = locale === 'ar';

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);
  const {
    isHidden,
    isHome,
    isLoggedIn,
    cartCount,
    garageOpen,
    garageVehicles,
    garageRef,
    toggleGarage,
    closeGarage,
    cartHref,
    accountHref,
    loginHref,
  } = useNavbar();

  if (isHidden) return null;

  const garageCount = garageVehicles.length;

  return (
    <header className={`${classes.root} ${isHome ? classes.overlay : ''}`.trim()}>
      <nav className={classes.bar} aria-label="Primary">
        <Link href="/" className={classes.logoLink} aria-label="PartLogiQ home">
          <Image
            src="/logo.png"
            alt="PartLogiQ"
            width={1174}
            height={438}
            className={classes.logo}
            priority
            // Served as-is: the optimizer was flattening the transparent PNG's alpha to a
            // white plate. It's a tiny static asset, so skip optimization for exact transparency.
            unoptimized
          />
        </Link>

        <div className={classes.actions}>
          <button type="button" className={classes.language} onClick={() => setLocale(ar ? 'en' : 'ar')} aria-label={ar ? 'Switch to English' : 'التبديل إلى العربية'} lang={ar ? 'en' : 'ar'}>{ar ? '🌐 English' : '🌐 العربية'}</button>
          <div className={classes.garage} ref={garageRef}>
            <button
              type="button"
              className={classes.garageButton}
              aria-label={ar ? 'مرآبي' : garageText.label}
              onClick={() => { setMenuOpen(false); toggleGarage(); }}
              aria-haspopup="true"
              aria-expanded={garageOpen}
            >
              <Icon name="car" size="sm" />
              <span className={classes.garageLabel}>
                {ar ? 'مرآبي' : garageText.label}{isLoggedIn ? ` (${garageCount})` : ''}
              </span>
              <Icon name="chevronDown" size="sm" className={classes.caret} />
            </button>

            {garageOpen && (
              <div className={classes.garagePanel} role="menu">
                {!isLoggedIn ? (
                  <div className={classes.garageEmpty}>
                    <Icon name="car" size="lg" />
                    <p className={classes.garageEmptyTitle}>{ar ? 'مرآبك مقفل' : garageText.lockedTitle}</p>
                    <span className={classes.garageEmptyHint}>{ar ? 'سجّل الدخول لحفظ مركباتك والعثور على القطع المناسبة.' : garageText.lockedHint}</span>
                    <Link href={loginHref} className={classes.garageLoginButton} onClick={closeGarage}>
                      {ar ? 'تسجيل الدخول' : garageText.loginCta}
                    </Link>
                  </div>
                ) : (
                  <>
                    <p className={classes.garagePanelTitle}>{garageText.label} ({garageCount})</p>
                    {garageCount === 0 ? (
                      <div className={classes.garageEmpty}>
                        <Icon name="car" size="lg" />
                        <p className={classes.garageEmptyTitle}>{ar ? 'لا توجد مركبات بعد' : garageText.emptyTitle}</p>
                        <span className={classes.garageEmptyHint}>{ar ? 'أضف مركبة لرؤية القطع المناسبة.' : garageText.emptyHint}</span>
                      </div>
                    ) : (
                      <ul className={classes.garageList}>
                        {garageVehicles.map((vehicle) => (
                          <li key={vehicle.id} role="menuitem" className={classes.garageItem}>
                            <Icon name="car" size="sm" />
                            {vehicle.searchHref ? (
                              <Link
                                href={vehicle.searchHref}
                                className={classes.garageItemLink}
                                onClick={closeGarage}
                                title={`${garageText.searchPartsTitle} ${vehicle.label}`}
                              >
                                {vehicle.label}
                              </Link>
                            ) : (
                              <span>{vehicle.label}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link
                      href="/account?tab=garage"
                      className={classes.garageViewAll}
                      onClick={closeGarage}
                    >
                      {ar ? 'عرض المرآب' : garageText.viewAll}
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <Link href={accountHref} className={classes.account} aria-label={ar ? 'حسابي' : 'Account'}>
            <Icon name="userOutline" size="sm" />
            <span className={classes.accountLabel}>{ar ? 'حسابي' : 'Account'}</span>
          </Link>

          <Link
            href={cartHref}
            className={classes.cart}
            aria-label={ar ? `السلة (${cartCount})` : `Cart (${cartCount} items)`}
          >
            <Icon name="cart" size="md" />
            {cartCount > 0 && <span className={classes.cartBadge}>{cartCount}</span>}
          </Link>
          <button
            type="button"
            className={classes.menuButton}
            aria-label={ar ? (menuOpen ? 'إغلاق القائمة' : 'فتح القائمة') : (menuOpen ? 'Close navigation' : 'Open navigation')}
            aria-expanded={menuOpen}
            aria-controls="store-navigation"
            onClick={() => { closeGarage(); setMenuOpen((open) => !open); }}
          >
            <span className={classes.menuLines} aria-hidden="true" />
          </button>
        </div>
      </nav>
      <nav id="store-navigation" className={`${classes.navigation} ${menuOpen ? classes.navigationOpen : ''}`} aria-label="Shop navigation">
        <div className={classes.navigationInner}>
          <span className={classes.menuHeading}>{ar ? 'تصفح القطع' : 'Explore parts'}</span>
          <Link href="/categories" onClick={() => setMenuOpen(false)}><Icon name="gears" size="sm" /> {ar ? 'فئات القطع' : 'Shop categories'}</Link>
          <Link href="/#vehicle-search" onClick={() => setMenuOpen(false)}><Icon name="car" size="sm" /> {ar ? 'البحث بالمركبة' : 'Find by vehicle'}</Link>
          <Link href="/search" onClick={() => setMenuOpen(false)}><Icon name="search" size="sm" /> {ar ? 'البحث عن قطع' : 'Search parts'}</Link>
          <span className={classes.navTagline}>{ar ? 'قطعتك المناسبة تبدأ من هنا' : 'THE RIGHT PART STARTS HERE'} <span aria-hidden="true">{"//"}</span></span>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
