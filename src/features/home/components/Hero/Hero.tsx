'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { HeroSearch } from '@/features/search/components/HeroSearch';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
import classes from './Hero.module.scss';

const slides = [
  { image: '/hero-gulf.png', en: 'Made for every journey', ar: 'لكل رحلة على الطريق' },
  { image: '/Hero_bg.jpg', en: 'Parts that keep you moving', ar: 'قطع تبقيك على الطريق' },
  { image: '/hero-coast.png', en: 'The road ahead', ar: 'الطريق أمامك' },
  { image: '/hero-workshop.png', en: 'Precision in every part', ar: 'دقة في كل قطعة' },
  { image: '/hero-mountains.png', en: 'Ready for every road', ar: 'جاهزون لكل طريق' },
];

export function Hero() {
  const { locale } = useStoreLocale();
  const ar = locale === 'ar';
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (paused || reducedMotion.matches) return;
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section className={classes.root}>
      <div className={classes.banner}>
        {slides.map((item, index) => (
          <div key={item.image} className={`${classes.slide} ${index === slide ? classes.slideActive : ''}`} aria-hidden="true">
            <Image src={item.image} alt="" fill priority={index === 0} sizes="100vw" className={classes.bg} />
          </div>
        ))}
        <div className={classes.scrim} />
        <div className={classes.content}>
          <span className={classes.eyebrow}>{ar ? 'لطرق الخليج وما بعدها' : 'BUILT FOR THE ROAD AHEAD'}</span>
          <h1 className={classes.heading}>{ar ? 'القطعة المناسبة.' : 'The right part.'}<br /><span>{ar ? 'في الوقت المناسب.' : 'Right when you need it.'}</span></h1>
          <p className={classes.subheading}>{ar ? 'اعثر على قطع غيار مركبتك بطريقة بحث أكثر ذكاءً.' : 'Find the parts your vehicle needs, with a smarter way to search.'}</p>
        </div>
        <div className={classes.slideControls} aria-label={ar ? 'صور الواجهة' : 'Hero images'}>
          {slides.map((item, index) => (
            <button key={item.image} type="button" className={`${classes.slideDot} ${index === slide ? classes.slideDotActive : ''}`} aria-label={ar ? item.ar : item.en} aria-pressed={index === slide} onClick={() => { setSlide(index); setPaused(true); }} />
          ))}
          <button type="button" className={classes.pause} onClick={() => setPaused(!paused)} aria-label={paused ? (ar ? 'تشغيل الصور' : 'Play images') : (ar ? 'إيقاف الصور' : 'Pause images')}>{paused ? '▶' : 'Ⅱ'}</button>
        </div>
      </div>
      <div className={classes.searchDock}>
        <div className={classes.searchInner}><HeroSearch /></div>
      </div>
    </section>
  );
}
