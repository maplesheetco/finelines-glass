import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { COMPANY, CITY_PAGES, PROJECTS, COLLECTION_CITIES } from '../data.js';
import { RAILING_DESIGNS, SHOWER_DESIGNS } from '../designs.js';
import { projectAnchor } from './Projects.jsx';
import ServiceGrid from '../components/ServiceGrid.jsx';
import ProcessSteps from '../components/ProcessSteps.jsx';
import Reveal from '../components/Reveal.jsx';
import NotFound from './NotFound.jsx';

// One page per city, e.g. /service-areas/coquitlam. All the wording lives in
// CITY_PAGES (src/data.js); add a city there and it gets its own page,
// sitemap entry and search title automatically.
export default function CityPage() {
  const { slug } = useParams();
  const city = CITY_PAGES.find((c) => c.slug === slug);
  if (!city) return <NotFound />;

  const projects = PROJECTS.filter((p) => city.projects.includes(p.name));
  // Up to three photos from each local job, shown together in one grid.
  const photos = projects.flatMap((project) =>
    project.photos.slice(0, 3).map((photo) => ({ project, photo })),
  );
  const cityPageFor = (name) => CITY_PAGES.find((c) => c.name === name);
  // The photo collections mix jobs from several cities, so they are linked
  // as a whole rather than shown as "photos from this city".
  const collections = city.inCollections
    ? PROJECTS.filter((p) => p.collection)
    : [];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="service-crumb">
            {COMPANY.shortName} / <Link to="/service-areas">Service Areas</Link> / {city.name}
          </p>
          <h1>Glass Railings, Showers &amp; Custom Glass in {city.name}</h1>
          <p>
            Railings, showers, mirrors, windows and custom glass, measured and installed by our own
            team. Serving {city.name} and the rest of {city.area}.
          </p>
          <div className="hero-actions" style={{ marginTop: 24 }}>
            <Link className="btn btn-primary" to="/request-estimate">Request an Estimate</Link>
            <a className="btn btn-outline" href={COMPANY.phoneHref}>Call {COMPANY.phone}</a>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container" style={{ maxWidth: 760 }}>
          <Reveal><h2 className="section-heading">Your local glass installer in {city.name}</h2></Reveal>
          {city.intro.map((p, i) => (
            <Reveal key={i} delay={60 + i * 60}>
              <p style={{ lineHeight: 1.7, color: 'var(--gray)' }}>{p}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Same wording for every city on purpose: general facts about our
          railing work only, never a local job or detail we can't back up. */}
      <section className="block tint">
        <div className="container" style={{ maxWidth: 760 }}>
          <Reveal><h2 className="section-heading">Glass railings in {city.name}</h2></Reveal>
          <Reveal delay={60}>
            <p style={{ lineHeight: 1.7, color: 'var(--gray)' }}>
              We install interior and exterior glass railings for stairs, landings, decks, balconies
              and rooftops in {city.name} and across {city.area}. Every railing is measured on site
              and installed by our own team, and where engineering is required we work with your
              Structural Engineer before installation.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <p style={{ lineHeight: 1.7, color: 'var(--gray)', marginBottom: 8 }}>The railing systems we install:</p>
            <ul className="service-detail-list">
              {RAILING_DESIGNS.map((d) => (
                <li key={d.slug}>
                  <Link to={`/services/glass-railings/${d.slug}`}>{d.title}</Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={140}>
            <p style={{ marginTop: 20 }}>
              <Link to="/services/glass-railings">Compare glass railing options</Link>
              {' · '}
              <Link to="/projects#glass-railings">See our glass railing photos</Link>
            </p>
          </Reveal>
        </div>
      </section>

      {/* Same wording for every city on purpose, like the railings section:
          general facts about our shower work only. */}
      <section className="block">
        <div className="container" style={{ maxWidth: 760 }}>
          <Reveal><h2 className="section-heading">Frameless showers in {city.name}</h2></Reveal>
          <Reveal delay={60}>
            <p style={{ lineHeight: 1.7, color: 'var(--gray)' }}>
              We install custom frameless shower enclosures, steam showers and bathtub glass panels in{' '}
              {city.name} and across {city.area}. Every enclosure is measured on site and built around
              your walls, curb and fixtures, and we install framed enclosures when a project calls for
              them.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <p style={{ lineHeight: 1.7, color: 'var(--gray)', marginBottom: 8 }}>The shower layouts we install:</p>
            <ul className="service-detail-list">
              {SHOWER_DESIGNS.map((d) => (
                <li key={d.slug}>
                  <Link to={`/services/frameless-shower-enclosures/${d.slug}`}>{d.title}</Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={140}>
            <p style={{ marginTop: 20 }}>
              <Link to="/services/frameless-shower-enclosures">Compare shower enclosure options</Link>
              {' · '}
              <Link to="/projects#shower-enclosures">See our shower photos</Link>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="block tint">
        <div className="container">
          <Reveal><h2 className="section-heading">What we install in {city.name}</h2></Reveal>
          <ServiceGrid />
        </div>
      </section>

      {projects.length > 0 && (
        <section className="block">
          <div className="container">
            <Reveal><h2 className="section-heading">Recent work in and around {city.name}</h2></Reveal>
            {/* auto-fill keeps a lone photo card-sized instead of stretching full width */}
            <div className="project-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {photos.map(({ project, photo }, i) => (
                <Reveal key={photo.src} delay={(i % 3) * 90}>
                  <div className="project-card" style={{ cursor: 'default' }}>
                    <div className="project-card-image-wrap">
                      <img src={photo.src} alt={`${project.name} - ${photo.label}`} loading="lazy" />
                    </div>
                    <div className="project-card-name">{project.name}</div>
                    <div className="project-card-summary">{photo.label}</div>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal>
              <p style={{ marginTop: 24 }}><Link to="/projects">See all our projects &rarr;</Link></p>
            </Reveal>
          </div>
        </section>
      )}

      {collections.length > 0 && (
        <section className="block">
          <div className="container">
            <Reveal><h2 className="section-heading">Our project collections</h2></Reveal>
            <Reveal delay={60}>
              <p style={{ lineHeight: 1.7, color: 'var(--gray)', maxWidth: 760 }}>
                These galleries bring together jobs from {COLLECTION_CITIES.slice(0, -1).join(', ')} and{' '}
                {COLLECTION_CITIES[COLLECTION_CITIES.length - 1]}, including work in {city.name}.
              </p>
            </Reveal>
            <div className="project-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
              {collections.map((p, i) => (
                <Reveal key={p.name} delay={(i % 3) * 90}>
                  <Link className="project-card" to={`/projects#${projectAnchor(p.name)}`}>
                    <div className="project-card-image-wrap">
                      <img src={p.photos[0].src} alt={`${p.name} - ${p.photos[0].label}`} loading="lazy" />
                      <span className="project-card-badge">{p.photos.length} photos</span>
                    </div>
                    <div className="project-card-name">{p.name}</div>
                    <div className="project-card-summary">{p.summary}</div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="block tint">
        <div className="container">
          <Reveal><h2 className="section-heading">How a {city.name} job works</h2></Reveal>
          <ProcessSteps />
        </div>
      </section>

      <section className="block">
        <div className="container" style={{ maxWidth: 760 }}>
          <Reveal><h2 className="section-heading">Nearby areas we serve</h2></Reveal>
          <Reveal delay={60}>
            <p style={{ lineHeight: 1.9, color: 'var(--gray)' }}>
              {city.nearby.map((name, i) => {
                const page = cityPageFor(name);
                return (
                  <React.Fragment key={name}>
                    {i > 0 && ' · '}
                    {page ? <Link to={`/service-areas/${page.slug}`}>{name}</Link> : name}
                  </React.Fragment>
                );
              })}
              {' '}and the rest of the <Link to="/service-areas">Lower Mainland and Fraser Valley</Link>.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <p style={{ lineHeight: 1.7, color: 'var(--gray)' }}>
              Office hours: {COMPANY.hours.map((h) => `${h.day} ${h.time}`).join(' · ')}.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="block tint" style={{ textAlign: 'center' }}>
        <div className="container">
          <Reveal><h2 className="section-heading">Planning a glass project in {city.name}?</h2></Reveal>
          <Reveal delay={60}>
            <p className="section-subheading" style={{ margin: '0 auto 24px' }}>
              Tell us what you have in mind and we'll get back to you with a straightforward estimate.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link className="btn btn-primary" to="/request-estimate">Request an Estimate</Link>
              <a className="btn btn-outline-navy" href={COMPANY.phoneHref}>Call {COMPANY.phone}</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
