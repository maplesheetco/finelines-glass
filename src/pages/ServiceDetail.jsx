import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { COMPANY, SERVICES, PROJECTS, FAQ_GROUPS } from '../data.js';
import { projectAnchor } from './Projects.jsx';
import { SHOWER_DESIGNS, SHOWER_CUSTOM_LAYOUT, RAILING_DESIGNS, RAILING_CUSTOM_NOTE, WINE_DESIGNS, WINE_CUSTOM_NOTE, PARTITION_DESIGNS, PARTITION_CUSTOM_NOTE, MIRROR_DESIGNS, MIRROR_CUSTOM_NOTE, WINDOW_DESIGNS, WINDOW_CUSTOM_NOTE, SKYLIGHT_DESIGNS, SKYLIGHT_CUSTOM_NOTE, CUSTOM_GLASS_DESIGNS, CUSTOM_GLASS_NOTE } from '../designs.js';
import ServiceIcon from '../components/ServiceIcon.jsx';
import Reveal from '../components/Reveal.jsx';
import RelatedLinks from '../components/RelatedLinks.jsx';
import PhotoSlideshow from '../components/PhotoSlideshow.jsx';

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = SERVICES.find((s) => s.slug === slug);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  const otherServices = SERVICES.filter((s) => s.slug !== slug);
  const isShowerEnclosures = slug === 'frameless-shower-enclosures';
  const isGlassRailings = slug === 'glass-railings';
  const isWineCellars = slug === 'wine-cellars';
  const isCommercialGlazing = slug === 'commercial-glazing-office-partitions';
  const isMirrors = slug === 'mirrors';
  const isWindow = slug === 'window-replacement-film';
  const isSkylights = slug === 'skylights';
  const isCustomGlass = slug === 'custom-glass-solutions';
  const featured = Boolean(service.heroSlides);
  // FAQ groups tied to this service (FAQ_GROUPS[].service); their FAQPage
  // schema is added to the page head at build time by seo.js.
  const faqs = FAQ_GROUPS.filter((g) => g.service === slug).flatMap((g) => g.faqs);
  // Photo grid from one or more PROJECTS entries (SERVICES[].gallery;
  // `collection` is a name or a list of names): either a hand-picked list of
  // photos or every Nth one, about a dozen, each linking to its gallery on
  // /projects. Collections mix jobs from several cities, so photos are never
  // labelled with a city.
  const gallery = service.gallery;
  const galleryCollections = gallery
    ? [].concat(gallery.collection).map((name) => PROJECTS.find((p) => p.name === name)).filter(Boolean)
    : [];
  const galleryPhotos = galleryCollections.length === 0
    ? []
    : gallery.photos
      ? gallery.photos
        .map((name) => {
          const project = galleryCollections.find((c) => c.photos.some((ph) => ph.src === `/images/${name}.webp`));
          return project && { project, photo: project.photos.find((ph) => ph.src === `/images/${name}.webp`) };
        })
        .filter(Boolean)
      : galleryCollections[0].photos
        .filter((_, i) => i % (gallery.every || 4) === 0)
        .slice(0, 12)
        .map((photo) => ({ project: galleryCollections[0], photo }));
  const galleryAllLabels = gallery ? [].concat(gallery.allLabel) : [];
  // "Unusual layout" call to action, shown right after the photos on pages
  // with a photo hero.
  const customNote = isShowerEnclosures ? SHOWER_CUSTOM_LAYOUT
    : isGlassRailings ? RAILING_CUSTOM_NOTE
    : isWineCellars ? WINE_CUSTOM_NOTE
    : isCommercialGlazing ? PARTITION_CUSTOM_NOTE
    : isSkylights ? SKYLIGHT_CUSTOM_NOTE
    : isMirrors ? MIRROR_CUSTOM_NOTE
    : isWindow ? WINDOW_CUSTOM_NOTE
    : isCustomGlass ? CUSTOM_GLASS_NOTE
    : null;

  return (
    <>
      <section className={`page-hero${service.heroSlides ? ' page-hero-split' : ''}`}>
        <div className="container">
          <div className="page-hero-copy">
            <p className="service-crumb">
              {COMPANY.shortName} / <Link to="/services">Services</Link> / {service.title}
            </p>
            <h1>{service.heading || service.title}</h1>
            <p>{service.blurb}</p>
            {service.heroSlides && (
              <div className="hero-actions" style={{ marginTop: 24 }}>
                <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
                <a className="btn btn-outline" href={COMPANY.phoneHref}>Call {COMPANY.phone}</a>
              </div>
            )}
          </div>
          {service.heroSlides && (
            <PhotoSlideshow
              slides={service.heroSlides}
              className="page-hero-slides"
              label={`${service.heading || service.title} installed by ${COMPANY.shortName}`}
            />
          )}
        </div>
      </section>

      {/* Pages with a photo hero (heroSlides): the longer description and an
          "At a glance" card on the left, the usual sidebar on the right. */}
      {featured && (
        <section className="block">
          <div className="container service-detail-layout">
            <div className="service-detail-main">
              <Reveal>
                <div>
                  {[service.detail, ...(service.detailMore || [])].map((p) => (
                    <p key={p} className="service-detail-copy">{p}</p>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={80}>
                <div className="service-intro-card">
                  <h2>At a glance</h2>
                  <ul className="service-highlights">
                    {service.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
            <Reveal delay={100}>
              <aside className="service-detail-aside service-detail-aside-compact">
                <h3>Other services</h3>
                <ul className="service-detail-list">
                  {otherServices.map((s) => (
                    <li key={s.slug}>
                      <Link to={`/services/${s.slug}`}>{s.title}</Link>
                    </li>
                  ))}
                </ul>
                <RelatedLinks serviceSlug={service.slug} />
              </aside>
            </Reveal>
          </div>
        </section>
      )}

      {!featured && (
      <section className="block">
        <div className="container service-detail-layout">
          <div className="service-detail-main">
            <ServiceIcon name={service.icon} />
            <Reveal><p className="service-detail-copy">{service.detail}</p></Reveal>

            <Reveal delay={80}>
              <ul className="service-highlights">
                {service.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={140}>
              <div className="hero-actions" style={{ marginTop: 28 }}>
                <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
                <a className="btn btn-outline-navy" href="/projects">See Our Work</a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={100}>
            <aside className="service-detail-aside">
              <h3>Other services</h3>
              <ul className="service-detail-list">
                {otherServices.map((s) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`}>{s.title}</Link>
                  </li>
                ))}
              </ul>
              <p className="service-detail-areas">
                Serving {COMPANY.serviceAreas.join(', ')}.
              </p>
              <RelatedLinks serviceSlug={service.slug} />
            </aside>
          </Reveal>
        </div>
      </section>
      )}

      {isShowerEnclosures && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">Typical Shower Designs</h2>
              <p className="section-subheading">
                Four layouts cover most bathrooms. Each is fully custom-measured and built to your
                space — these are a starting point for the conversation, not a fixed menu.
              </p>
            </Reveal>

            <div className="shower-design-grid shower-design-grid-four">
              {SHOWER_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/frameless-shower-enclosures/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle}) — installed enclosure photo and plan-view diagram`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full design details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100}>
              <p className="spec-note" style={{ maxWidth: 720 }}>
                Hardware finishes for any of these layouts — chrome, matte black, brushed nickel,
                brushed gold/brass, and more — are shown in our{' '}
                <Link to="/hardware-finishes">Hardware &amp; Finishes</Link> section.
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {isShowerEnclosures && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{SHOWER_CUSTOM_LAYOUT.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {SHOWER_CUSTOM_LAYOUT.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}

      {isGlassRailings && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">Typical Glass Railing Systems</h2>
              <p className="section-subheading">
                Five proven systems cover most projects. Each is engineered and fabricated around your
                specific structure — these are a starting point for the conversation, not a fixed menu.
              </p>
            </Reveal>

            <div className="shower-design-grid">
              {RAILING_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/glass-railings/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle}) — installed glass railing`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full design details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100}>
              <p className="spec-note" style={{ maxWidth: 720 }}>
                Hardware and finish options for each system — chrome, matte black, brushed nickel,
                brushed gold/brass, and more — are shown in our{' '}
                <Link to="/hardware-finishes">Hardware &amp; Finishes</Link> section.
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {isGlassRailings && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{RAILING_CUSTOM_NOTE.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {RAILING_CUSTOM_NOTE.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}

      {isWineCellars && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">Typical Wine Cellar Enclosures</h2>
              <p className="section-subheading">
                Three proven systems cover most spaces. Each is custom-measured and fabricated
                around your room — these are a starting point for the conversation, not a fixed menu.
              </p>
            </Reveal>

            <div className="shower-design-grid">
              {WINE_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/wine-cellars/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle}) — installed wine cellar enclosure`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full design details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100}>
              <p className="spec-note" style={{ maxWidth: 720 }}>
                Hardware and finish options for each system — chrome, matte black, brushed nickel,
                brushed gold/brass, and more — are shown in our{' '}
                <Link to="/hardware-finishes">Hardware &amp; Finishes</Link> section.
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {isCommercialGlazing && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">Typical Commercial Glazing & Partition Systems</h2>
              <p className="section-subheading">
                Three proven systems cover most commercial and office projects. Each is engineered
                and fabricated around your building and scope of work — these are a starting point
                for the conversation, not a fixed menu.
              </p>
            </Reveal>

            <div className="shower-design-grid">
              {PARTITION_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/commercial-glazing-office-partitions/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle}) — commercial glazing installation`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full design details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100}>
              <p className="spec-note" style={{ maxWidth: 720 }}>
                Hardware and finish options for these systems — chrome, matte black, brushed nickel,
                brushed gold/brass, and more — are shown in our{' '}
                <Link to="/hardware-finishes">Hardware &amp; Finishes</Link> section.
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {isSkylights && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">New Installation or Replacement?</h2>
              <p className="section-subheading">
                Two different services for two different situations — a first skylight going into a
                space, or an existing one that's fogged, leaking, or failed. Not sure which one fits?
                Reach out and we'll help you figure it out.
              </p>
            </Reveal>

            <div className="shower-design-grid">
              {SKYLIGHT_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/skylights/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle}) — before and after`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {isMirrors && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">Typical Mirror Finishes</h2>
              <p className="section-subheading">
                Three popular finishes cover most spaces. Each is custom-cut and fabricated to fit
                your exact room — these are a starting point for the conversation, not a fixed menu.
              </p>
            </Reveal>

            <div className="shower-design-grid">
              {MIRROR_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/mirrors/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle}) — mirror installation`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full design details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100}>
              <p className="spec-note" style={{ maxWidth: 720 }}>
                Where a mirror installation incorporates related glass hardware, available styles and
                finishes are shown in our{' '}
                <Link to="/hardware-finishes">Hardware &amp; Finishes</Link> section.
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {isWindow && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">Window Replacement or Window Film?</h2>
              <p className="section-subheading">
                Two different services for two different problems — a failed window system, or existing
                glass that needs to perform differently. Not sure which one fits? Reach out and we'll help
                you figure it out.
              </p>
            </Reveal>

            <div className="shower-design-grid">
              {WINDOW_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/window-replacement-film/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle}) — before and after`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {isCustomGlass && (
        <section className="block tint">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">Custom Glass Categories</h2>
              <p className="section-subheading">
                Six of the custom requests we see most often. Each is fully custom-measured and
                fabricated around your project — these are a starting point for the conversation,
                not a fixed menu.
              </p>
            </Reveal>

            <div className="shower-design-grid">
              {CUSTOM_GLASS_DESIGNS.map((d, i) => (
                <Reveal key={d.number} delay={i * 60}>
                  <Link to={`/services/custom-glass-solutions/${d.slug}`} className="shower-design-card card-link">
                    <img src={d.image} alt={`${d.title} (${d.subtitle})`} loading="lazy" />
                    <div className="shower-design-card-body">
                      <h3>{d.number}. {d.title}</h3>
                      <p className="shower-design-subtitle">{d.subtitle}</p>
                      <p>{d.blurb}</p>
                      <p className="card-link-cta">See the full details &rarr;</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {galleryPhotos.length > 0 && (
        <section className="block">
          <div className="container">
            <Reveal>
              <h2 className="section-heading">{gallery.heading}</h2>
              <p className="section-subheading">{gallery.intro}</p>
            </Reveal>
            <div className="project-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
              {galleryPhotos.map(({ project, photo }, i) => (
                <Reveal key={photo.src} delay={(i % 3) * 90}>
                  <Link className="project-card" to={`/projects#${projectAnchor(project.name)}`}>
                    <div className="project-card-image-wrap">
                      <img src={photo.src} alt={photo.label} loading="lazy" />
                    </div>
                    <div className="project-card-summary project-card-caption">{photo.label}</div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <Reveal>
              <p style={{ marginTop: 24 }}>
                {galleryCollections.map((c, i) => (
                  <React.Fragment key={c.name}>
                    {i > 0 && <span aria-hidden="true"> &middot; </span>}
                    <Link to={`/projects#${projectAnchor(c.name)}`}>
                      See all {c.photos.length} {galleryAllLabels[i] || `${c.name} photos`} &rarr;
                    </Link>
                  </React.Fragment>
                ))}
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {featured && customNote && (
        <section className="block tint" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{customNote.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {customNote.body}
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
              <a className="btn btn-outline-navy" href={COMPANY.phoneHref}>Call {COMPANY.phone}</a>
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className={`block${featured ? '' : ' tint'}`}>
          <div className="container" style={{ maxWidth: 760 }}>
            <Reveal><h2 className="section-heading">{service.faqHeading || 'Common Questions'}</h2></Reveal>
            {faqs.map((f) => (
              <details className="faq-item" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
                {f.link && f.link.to !== `/services/${slug}` && (
                  <Link className="faq-link" to={f.link.to}>{f.link.label} →</Link>
                )}
              </details>
            ))}
            <p style={{ marginTop: 20 }}>
              More answers on our <Link to="/services">services page</Link>.
            </p>
          </div>
        </section>
      )}


      {isWineCellars && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{WINE_CUSTOM_NOTE.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {WINE_CUSTOM_NOTE.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}

      {isCommercialGlazing && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{PARTITION_CUSTOM_NOTE.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {PARTITION_CUSTOM_NOTE.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}

      {isMirrors && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{MIRROR_CUSTOM_NOTE.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {MIRROR_CUSTOM_NOTE.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}

      {isWindow && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{WINDOW_CUSTOM_NOTE.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {WINDOW_CUSTOM_NOTE.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}

      {isSkylights && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{SKYLIGHT_CUSTOM_NOTE.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {SKYLIGHT_CUSTOM_NOTE.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}

      {isCustomGlass && !featured && (
        <section className="block" style={{ textAlign: 'center' }}>
          <div className="container">
            <h2 className="section-heading">{CUSTOM_GLASS_NOTE.heading}</h2>
            <p className="section-subheading" style={{ margin: '0 auto 28px' }}>
              {CUSTOM_GLASS_NOTE.body}
            </p>
            <a className="btn btn-primary" href="/request-estimate">Request an Estimate</a>
          </div>
        </section>
      )}
    </>
  );
}
