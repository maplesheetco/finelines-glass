import React, { useEffect, useState } from 'react';

// A slow crossfade through project photos. Used for the homepage hero and the
// photo card at the top of the glass railings page. `slides` is a list of
// { src, position }, where src is a photo name in public/images (with .webp
// and .jpg copies) and position is its CSS object-position.
//
// The first photo is in the prerendered HTML and loads eagerly. After the
// page has loaded, each next photo is fetched one slide ahead, so visitors
// never download photos they don't reach. Visitors who ask for reduced
// motion see the first photo only.
export default function PhotoSlideshow({ slides, interval = 6000, className = 'hero-slides', label, eager = true }) {
  const [index, setIndex] = useState(0);
  const [loadRest, setLoadRest] = useState(false);
  // How many slides are in the page so far (only ever grows).
  const [mounted, setMounted] = useState(1);
  useEffect(() => {
    if (loadRest) setMounted((m) => Math.max(m, Math.min(index + 2, slides.length)));
  }, [index, loadRest, slides.length]);

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) return undefined;
    const start = () => setLoadRest(true);
    if (document.readyState === 'complete') {
      const t = setTimeout(start, 1200);
      return () => clearTimeout(t);
    }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  useEffect(() => {
    if (!loadRest) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), interval);
    return () => clearTimeout(t);
  }, [index, loadRest, slides.length, interval]);

  // With a label the slideshow is one labelled image for screen readers;
  // without one it is decorative.
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' };

  return (
    <div className={className} {...a11y}>
      {slides.map((slide, i) => {
        if (i >= mounted) return null;
        return (
          <picture key={slide.src} className={`hero-slide${i === index ? ' active' : ''}`}>
            <source srcSet={`/images/${slide.src}.webp`} type="image/webp" />
            <img
              src={`/images/${slide.src}.jpg`}
              alt=""
              style={{ objectPosition: slide.position }}
              loading={i === 0 && eager ? 'eager' : 'lazy'}
              fetchpriority={i === 0 && eager ? 'high' : 'low'}
              decoding="async"
            />
          </picture>
        );
      })}
    </div>
  );
}
