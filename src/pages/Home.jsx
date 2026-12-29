import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY, PROJECTS_PREVIEW, TESTIMONIALS } from '../data.js';
import TrustStrip from '../components/TrustStrip.jsx';
import ServiceGrid from '../components/ServiceGrid.jsx';
import ProcessSteps from '../components/ProcessSteps.jsx';
import Reveal from '../components/Reveal.jsx';
import PhotoSlideshow from '../components/PhotoSlideshow.jsx';

// Auto-advances every 5s. The effect re-arms on every index change, so a
// manual arrow/dot click resets the countdown instead of fighting with the
// next scheduled auto-advance. Hovering (desktop) or touching (mobile) the
// carousel pauses it so a visitor reading a caption doesn't get skipped past.
function CompletedWorkCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = PROJECTS_PREVIEW.length;
  const goTo = (i) => setIndex((i + count) % count);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, 5000);
    return () => clearInterval(timer);
  }, [count, paused, index]);

  return (
    <div
      className="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div className="carousel-frame">
        <div className="carousel-slide">
          <img
            src={PROJECTS_PREVIEW[index].src}
            alt={PROJECTS_PREVIEW[index].caption}
            className="carousel-image"
            loading="lazy"
            decoding="async"
          />
        </div>
        <button
          type="button"
          className="carousel-arrow prev"
          aria-label="Previous project"
          onClick={() => goTo(index - 1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M15 5 L8 12 L15 19" stroke="#1B2A4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          className="carousel-arrow next"
          aria-label="Next project"
          onClick={() => goTo(index + 1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 5 L16 12 L9 19" stroke="#1B2A4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <p className="carousel-caption">{PROJECTS_PREVIEW[index].caption}</p>

      <div className="carousel-dots">
        {PROJECTS_PREVIEW.map((project, i) => (
          <button
            key={project.caption}
            type="button"
            className={i === index ? 'active' : ''}
            aria-label={`Show project ${i + 1}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}

// Homepage hero: a slow crossfade through finished project photos (picked by
// Lino from the Projects page), shown by components/PhotoSlideshow.jsx.
// Each photo also has an 800px copy (project-N-800.webp/.jpg) that phones
// load instead of the full 1400px file; add one when you add a photo here.
const HERO_SLIDES = [
  { src: 'project-2', position: 'center 55%' },  // Bellevue Dr. exterior glass railing
  { src: 'project-3', position: 'center 50%' },  // Richmond shower enclosure
  { src: 'project-207', position: 'center 40%' }, // crane lifting a large glass panel over a house roof
  { src: 'project-37', position: 'center 60%' }, // glass wine wall, lounge
  { src: 'project-87', position: 'center 62%' }, // floor-to-ceiling glass wall, floating stairs
  { src: 'project-9', position: 'center 50%' },  // West 34th shower enclosures
  { src: 'project-36', position: 'center 55%' }, // frameless glass wine room, games room
  { src: 'project-10', position: 'center 55%' }, // Pender Island deck railings
  { src: 'project-1', position: 'center 55%' },  // West Vancouver frameless shower
  { src: 'project-38', position: 'center 60%' }, // glass wine room, basement lounge
  { src: 'project-86', position: 'center 50%' }, // glass stair railing, modern entry
  { src: 'project-8', position: 'center 60%' },  // Cedarhurst St. glass wine cellar
  { src: 'project-4', position: 'center 50%' },  // interior glass railing
];
const HERO_INTERVAL = 6000;
// Phones show the hero as a card the width of the screen (max 560px);
// desktops show it across half the screen, so they keep the full photo.
const HERO_SIZES = '(max-width: 860px) min(calc(100vw - 40px), 560px), 1400px';

// Crane lifts and complex installs (Lino, 2026-12-21): Finelines arranges the
// site preparation for every glass lift, and arranges the crane lift whenever
// the crane can reach the height. Don't say Finelines owns or operates the
// crane, and don't name a city or what each panel was for (not known yet).
// The matching card (CRANE_CARD) lives in components/ServiceGrid.jsx.
const CRANE_STEPS = [
  {
    src: 'project-211',
    position: 'center 45%',
    title: 'Delivery & staging',
    text: 'The glass arrives wrapped and racked, and is staged on site ready for the lift.',
    alt: 'Wrapped racks of glass panels being lifted off a delivery truck by crane',
  },
  {
    src: 'project-210',
    position: 'center 40%',
    title: 'Site preparation',
    text: 'We prepare the site for the lift: clear access, a safe path overhead and a landing spot.',
    alt: 'Glass panel held flat by a vacuum lifter under a crane boom, above the trees',
  },
  {
    src: 'project-207',
    position: 'center 40%',
    title: 'The lift',
    text: 'Each panel is held by a vacuum lifter and carried over the roofline to where it goes.',
    alt: 'Large glass panel on a vacuum lifter hanging from a crane over a house roof',
  },
  {
    src: 'project-209',
    position: 'center 35%',
    title: 'Set in place',
    text: 'The panel is lowered straight to the opening, where our team sets and secures it.',
    alt: 'Crane lowering a glass panel toward the roof of a building',
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <div className="hero-eyebrow">{COMPANY.shortName} &middot; Vancouver, BC &middot; Since 1994</div>
            <h1>Custom glass, railings &amp; mirrors, built to last.</h1>
            <p>
              {COMPANY.shortName} is a Vancouver-based team of glass installers serving homes and
              builds across the Lower Mainland, Greater Vancouver, the Tri-City area and the Fraser
              Valley, making each space a little more beautiful — one shower enclosure, railing, and
              mirror at a time.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
              <a className="btn btn-outline" href="/projects">See Our Work</a>
            </div>
            <p className="hero-call">
              Prefer to talk? Call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
            </p>
          </div>
          <div className="hero-graphic">
            <PhotoSlideshow slides={HERO_SLIDES} interval={HERO_INTERVAL} sizes={HERO_SIZES} />
          </div>
        </div>
      </section>

      <TrustStrip />

      <section className="block">
        <div className="container">
          <Reveal><h2 className="section-heading">What we do</h2></Reveal>
          <Reveal delay={80}>
            <p className="section-subheading">
              From a single custom mirror to a full glass wine cellar, our team handles it start to finish.
            </p>
          </Reveal>
          <ServiceGrid />
        </div>
      </section>

      <section className="block tint" id="complex-installs">
        <div className="container">
          <Reveal><h2 className="section-heading">Crane lifts &amp; complex installs</h2></Reveal>
          <Reveal delay={80}>
            <p className="section-subheading">
              Some glass can't go up the stairs. For oversized panels, rooftops and openings high
              off the ground, we arrange the site preparation for every lift, and we arrange the
              crane lift too whenever a crane can reach the height.
            </p>
          </Reveal>
          <ol className="crane-steps">
            {CRANE_STEPS.map((step, i) => (
              <Reveal delay={(i % 4) * 90} key={step.src}>
                <li className="crane-step">
                  <picture>
                    <source srcSet={`/images/${step.src}.webp`} type="image/webp" />
                    <img
                      src={`/images/${step.src}.jpg`}
                      alt={step.alt}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: step.position }}
                    />
                  </picture>
                  <div className="crane-step-body">
                    <span className="crane-step-num">{i + 1}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
          <p className="crane-cta">
            Planning a job with big or hard-to-reach glass?{' '}
            <a href="/request-estimate">Tell us about it</a> and we'll plan the lift with you.
          </p>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <Reveal><h2 className="section-heading">Completed Work</h2></Reveal>
          <Reveal delay={80}>
            <p className="section-subheading">A look at some of our recent installations.</p>
          </Reveal>
          <Reveal delay={140}><div><CompletedWorkCarousel /></div></Reveal>
          <p className="section-more-link">
            <Link to="/projects">See all projects &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="block tint">
        <div className="container">
          <Reveal><h2 className="section-heading">How it works</h2></Reveal>
          <Reveal delay={80}>
            <p className="section-subheading">
              Every installation follows the same four steps, whether it's one mirror or a full
              commercial fit-out.
            </p>
          </Reveal>
          <ProcessSteps />
          <p className="section-more-link">
            <Link to="/about">More about our team &rarr;</Link>
          </p>
        </div>
      </section>

      {TESTIMONIALS.length > 0 && (
        <section className="block">
          <div className="container">
            <Reveal><h2 className="section-heading">What our customers say</h2></Reveal>
            <Reveal delay={80}>
              <p className="section-subheading">
                A few words from people we've worked with.
              </p>
            </Reveal>
            <div className="grid">
              {TESTIMONIALS.map((t, i) => (
                <Reveal delay={(i % 3) * 90} key={i}>
                  <div className="testimonial">
                    <svg className="quote-icon" width="26" height="20" viewBox="0 0 26 20" fill="currentColor" aria-hidden="true">
                      <path d="M0 20 V11 C0 4.5 4 0.5 10 0 V4.5 C6.5 5 4.5 7 4.5 11 H10 V20 H0 Z M15 20 V11 C15 4.5 19 0.5 25 0 V4.5 C21.5 5 19.5 7 19.5 11 H25 V20 H15 Z" />
                    </svg>
                    <p className="quote">&ldquo;{t.quote}&rdquo;</p>
                    <p className="name">{t.name}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="block">
        <div className="container">
          <Reveal><h2 className="section-heading">Ready to get started?</h2></Reveal>
          <Reveal delay={80}>
            <p className="section-subheading">
              Tell us a bit about your project and we'll get back to you with a straightforward estimate —
              no pressure, no surprises.
            </p>
          </Reveal>
          <Reveal delay={140}><a className="btn btn-primary" href="/request-estimate">Request an Estimate</a></Reveal>
          <p className="cta-contact">
            Or call <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>, {COMPANY.hours[0].day},{' '}
            {COMPANY.hours[0].time}.
          </p>
        </div>
      </section>
    </>
  );
}
