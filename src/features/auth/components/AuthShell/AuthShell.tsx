'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
// Folder imports (not the ui barrel): AuthShell renders on the server and the
// barrel would pull client-only modules (e.g. SearchBar's hook) into the server graph.
import { Surface } from '@/components/ui/Surface';
import { Tag } from '@/components/ui/Tag';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import classes from './AuthShell.module.scss';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
const AR_AUTH: Record<string, string> = { 'Welcome Back': 'مرحباً بعودتك', 'Login to find parts for your vehicle': 'سجّل الدخول للعثور على قطع غيار مركبتك', 'Create your account': 'أنشئ حسابك', 'Find parts faster and track your orders': 'اعثر على القطع بسرعة وتابع طلباتك', 'Forgot your password?': 'هل نسيت كلمة المرور؟', 'Set a new password': 'تعيين كلمة مرور جديدة' };

export interface AuthShellProps {
  /** Small role badge above the title (e.g. "Supplier portal"). */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** The client form component. */
  children: ReactNode;
  /** Cross-navigation links rendered under the form card. */
  footer?: ReactNode;
}

const SHELL = UI_TEXT.auth.shell;
/** Subtle proof-of-coverage strip; kept short so the scrim stays readable. */
const BRAND_LOGOS = ['toyota', 'bmw', 'mercedes-benz', 'hyundai', 'volkswagen'] as const;

/**
 * Shared split-screen shell for all auth pages: an automotive brand panel
 * (hero image + scrim + trust stats) beside the form card. Mobile-first —
 * the brand panel collapses to a compact band above the form.
 */
export function AuthShell({ eyebrow, title, subtitle, children, footer }: AuthShellProps) {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  return (
    <div className={classes.root} data-auth-shell>
      <aside className={classes.brand}>
        <Image
          src="/Hero_bg.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className={classes.brandBg}
        />
        <span className={classes.scrim} aria-hidden="true" />
        <Link href="/" className={classes.logoLink} aria-label="PartLogiQ home">
          <Image
            src="/logo.png"
            alt="PartLogiQ"
            width={1174}
            height={438}
            className={classes.logo}
            // Same as the navbar: served as-is so the transparent PNG keeps its alpha.
            unoptimized
          />
        </Link>
        <div className={classes.brandCopy}>
          <h2 className={classes.headline}>{ar ? 'اعثر على القطعة المناسبة من أول مرة.' : SHELL.headline}</h2>
          <p className={classes.tagline}>{ar ? 'منصتك الذكية لقطع غيار السيارات.' : SHELL.tagline}</p>
          <dl className={classes.stats}>
            {SHELL.stats.map((stat) => (
              <div key={stat.label} className={classes.stat}>
                <dt className={classes.statValue}>{stat.value}</dt>
                <dd className={classes.statLabel}>{ar ? ({ 'Parts catalogued': 'قطعة مفهرسة', 'Verified fitment': 'مطابقة المركبة', 'Doorstep delivery': 'التوصيل إلى الباب' } as Record<string, string>)[stat.label] ?? stat.label : stat.label}</dd>
              </div>
            ))}
          </dl>
          <div className={classes.brandLogos}>
            {BRAND_LOGOS.map((brand) => (
              <Image
                key={brand}
                src={`/brands/${brand}.png`}
                alt=""
                width={40}
                height={40}
                className={classes.brandLogo}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* div, not <main> — the root layout already renders main.main-content. */}
      <div className={classes.panel}>
        <div className={classes.panelInner}>
          <Surface padding="lg" radius="xl" shadow withBorder className={classes.card}>
            <header className={classes.cardHeader}>
              {eyebrow && <Tag label={eyebrow} tone="primary" className={classes.eyebrow} />}
              <h1 className={classes.title}>{ar ? (AR_AUTH[title] ?? title) : title}</h1>
              {subtitle && <p className={classes.subtitle}>{ar ? (AR_AUTH[subtitle] ?? subtitle) : subtitle}</p>}
            </header>
            {children}
          </Surface>
          {footer && <div className={classes.footer}>{ar && title === 'Welcome Back' ? (
            <><p>ليس لديك حساب؟ <Link href="/auth/register">إنشاء حساب</Link></p><p>هل أنت مورد؟ <Link href="/auth/supplier/login">بوابة الموردين</Link></p></>
          ) : ar && title === 'Create your account' ? (
            <p>لديك حساب بالفعل؟ <Link href="/auth/login">تسجيل الدخول</Link></p>
          ) : footer}</div>}
        </div>
      </div>
    </div>
  );
}
