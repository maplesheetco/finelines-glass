import React from 'react';
import { Link } from 'react-router-dom';
import { SERVICES } from '../data.js';
import ServiceIcon from './ServiceIcon.jsx';
import Reveal from './Reveal.jsx';

// The service cards shared by the Home, Services and About pages. On the
// 3-column desktop layout, a last row with one or two cards is centred
// (see .service-grid in index.css) instead of leaving an empty gap.
// Each card shows a real project photo behind a navy gradient when the
// service has `cardImage` set in data.js.
// Card for the homepage "Crane lifts & complex installs" section (Home.jsx),
// shown after the services on every page that uses ServiceGrid
// (Home, Services, About, city pages). Wording rules are in Home.jsx.
export const CRANE_CARD = {
  slug: 'crane-installs',
  to: '/#complex-installs',
  title: 'Crane Lifts & Complex Installs',
  blurb: 'Oversized panels, rooftops and hard-to-reach openings. We plan the lift and prepare the site.',
  icon: 'crane',
  cardImage: 'service-card-crane-installs',
  cardImagePosition: 'center 40%',
  cta: 'See how we do it',
};

// Links with an anchor (#...) use a plain link so the browser scrolls to them.
// forwardRef matters: Reveal passes a ref to each card to watch it scroll
// into view, and without it the cards stay invisible.
const CardLink = React.forwardRef(function CardLink({ to, ...props }, ref) {
  return to.includes('#')
    ? <a ref={ref} href={to} {...props} />
    : <Link ref={ref} to={to} {...props} />;
});

// `extraCards` are added after the services (same shape as SERVICES, with
// `to` instead of `slug`). By default that is the crane card, which links to
// a homepage section rather than a service page.
export default function ServiceGrid({ showBlurbs = true, extraCards = [CRANE_CARD] }) {
  const cards = [...SERVICES.map((s) => ({ ...s, to: `/services/${s.slug}` })), ...extraCards];
  const leftover = cards.length % 3;
  return (
    <div className={`grid grid-services service-grid${leftover ? ` leftover-${leftover}` : ''}`}>
      {cards.map((s, i) => (
        <Reveal delay={(i % 3) * 90} key={s.slug}>
          <CardLink
            to={s.to}
            className={`card card-link${s.cardImage ? ' service-card-photo' : ''}${showBlurbs ? '' : ' compact'}`}
          >
            {s.cardImage && (
              <picture className="service-card-bg" aria-hidden="true">
                <source srcSet={`/images/${s.cardImage}.webp`} type="image/webp" />
                <img
                  src={`/images/${s.cardImage}.jpg`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: s.cardImagePosition || 'center' }}
                />
              </picture>
            )}
            <span className="service-card-icon"><ServiceIcon name={s.icon} /></span>
            <h3>{s.title}</h3>
            {showBlurbs && <p>{s.blurb}</p>}
            <span className="card-link-cta">{s.cta || 'Learn more'} &rarr;</span>
          </CardLink>
        </Reveal>
      ))}
    </div>
  );
}
