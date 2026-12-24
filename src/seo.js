// ---------------------------------------------------------------------------
// PAGE TITLES, DESCRIPTIONS & SITEMAP
// Works out the <title>, meta description, share image and canonical URL for
// every page from the content in data.js, designs.js and articles.js, so a new service, design or article
// gets its own search listing automatically. Used in two places:
//   - components/PageMeta.jsx updates the browser tab/head as visitors move
//     between pages.
//   - vite.config.js writes a real HTML file per page at build time (so
//     Google, Facebook, iMessage etc. see the right title without running
//     JavaScript) and generates /sitemap.xml.
// ---------------------------------------------------------------------------
import { COMPANY, SERVICES, CITY_PAGES, FAQ_GROUPS, PROJECTS } from './data.js';
import { SHOWER_DESIGNS, RAILING_DESIGNS, WINE_DESIGNS, PARTITION_DESIGNS, MIRROR_DESIGNS, WINDOW_DESIGNS, SKYLIGHT_DESIGNS, CUSTOM_GLASS_DESIGNS } from './designs.js';
import { ARTICLES } from './articles.js';

// The live domain. Every canonical URL, share link and sitemap entry uses it.
export const SITE_URL = 'https://finelinesglass.ca';

// Photo shown when a page is shared and has no image of its own.
const DEFAULT_IMAGE = '/images/project-1.jpg';

const BRAND = COMPANY.shortName; // 'Finelines Glass'
const AREAS = 'Lower Mainland, Greater Vancouver, Tri-City & Fraser Valley';

const HOME = {
  title: 'Finelines Glass | Custom Glass, Railings & Mirrors in Vancouver',
  description: `Family-run glass contractor serving the ${AREAS} since 1994. Showers, railings, mirrors, windows, skylights.`,
};

// Fixed pages. Keep each description under ~160 characters so Google shows
// it in full.
const STATIC_PAGES = {
  '/': HOME,
  '/about': {
    title: `About ${BRAND} | Vancouver Glass Contractor Since 1994`,
    description: 'Finelines Glass is a family-run Vancouver glass contractor, established 1994, installing showers, railings, mirrors and windows across the Lower Mainland.',
  },
  '/services': {
    title: `Glass Installation Services in Vancouver | ${BRAND}`,
    description: 'Frameless showers, glass railings, wine cellars, office partitions, mirrors, windows, skylights and custom glass, installed across the Lower Mainland.',
  },
  '/hardware-finishes': {
    title: `Shower & Glass Hardware Finishes | ${BRAND}`,
    description: 'Shower and glass hardware finishes, glass types and thicknesses, and mirror options. Need hardware only? We order it for you and ship across Canada.',
  },
  '/projects': {
    title: `Completed Glass Projects in Vancouver | ${BRAND}`,
    description: 'Photos of completed Finelines Glass jobs across Vancouver: frameless showers, glass railings, wine cellars, storefronts, skylights and mirrors.',
  },
  '/articles': {
    title: `Glass Tips & Guides | ${BRAND} Articles`,
    description: 'Practical guides on frameless showers, glass railings, mirrors and hardware finishes from a family-run Vancouver glass installer, in business since 1994.',
  },
  '/contact': {
    title: `Contact ${BRAND} | ${COMPANY.phone}`,
    description: `Call ${COMPANY.phone} or email Finelines Glass. Mon–Fri 7:00 AM–3:30 PM, Saturday by appointment. Serving the Lower Mainland and Fraser Valley.`,
  },
  '/service-areas': {
    title: `Glass Installation Service Areas | ${BRAND}`,
    description: 'Finelines Glass installs showers, railings, mirrors and custom glass across Greater Vancouver, the Tri-Cities, the Fraser Valley and the Lower Mainland.',
  },
  '/request-estimate': {
    title: `Request a Free Estimate | ${BRAND}`,
    description: 'Free estimates from your project specs or drawings. Tell us about your shower, railing, mirror, window or custom glass project and we will get back to you.',
  },
  '/privacy-policy': {
    title: `Privacy Policy | ${BRAND}`,
    description: 'How Finelines Glass collects, uses and protects personal information from website forms, email, phone calls and Google Analytics, under BC privacy law.',
  },
  '/disclaimer': {
    title: `Disclaimer | ${BRAND}`,
    description: 'Finelines Glass articles and guides are general information, not engineering or code advice. Estimates come from your specs; photos show past work.',
  },
};

// Which design list belongs to which service page (/services/:slug/:designSlug).
const DESIGNS_BY_SERVICE = {
  'frameless-shower-enclosures': SHOWER_DESIGNS,
  'glass-railings': RAILING_DESIGNS,
  'wine-cellars': WINE_DESIGNS,
  'commercial-glazing-office-partitions': PARTITION_DESIGNS,
  mirrors: MIRROR_DESIGNS,
  'window-replacement-film': WINDOW_DESIGNS,
  skylights: SKYLIGHT_DESIGNS,
  'custom-glass-solutions': CUSTOM_GLASS_DESIGNS,
};

const NOT_FOUND = {
  title: `Page Not Found | ${BRAND}`,
  description: HOME.description,
  noindex: true,
};

// Shortens text to fit a search snippet without cutting a word in half.
function clip(text, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[,;:.\s—–-]+$/, '') + '…';
}

// "Glass Shelving" -> "Glass Shelving in Vancouver | Finelines Glass", leaving
// out "in Vancouver", then the brand, when the title would get too long for
// Google (~60 chars).
function withBrand(name) {
  const local = `${name} in Vancouver | ${BRAND}`;
  if (local.length <= 60) return local;
  const branded = `${name} | ${BRAND}`;
  return branded.length <= 65 ? branded : name;
}

function isPublished(article, now) {
  return !article.publishAt || new Date(article.publishAt) <= now;
}

// Strips a trailing slash so /services/ and /services are the same page.
export function normalizePath(pathname) {
  const p = pathname.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

// Share photo for a city page: the first photo of its first local job, or
// the railings card photo when the city has no job of its own yet.
function cityShareImage(city) {
  for (const name of city.projects) {
    const project = PROJECTS.find((p) => p.name === name);
    if (project && project.photos.length) return project.photos[0].src;
  }
  return '/images/service-card-glass-railings.jpg';
}

// Returns { path, title, description, image, noindex } for a URL path.
export function getPageMeta(pathname, now = new Date()) {
  const path = normalizePath(pathname);
  let meta = STATIC_PAGES[path];

  if (!meta) {
    const [, section, slug, designSlug, extra] = path.split('/');

    if (section === 'services' && slug && !extra) {
      const service = SERVICES.find((s) => s.slug === slug);
      if (service && !designSlug) {
        meta = {
          title: service.seoTitle || withBrand(service.title),
          description: clip(service.seoDescription || service.blurb),
          image: `/images/${service.cardImage}.jpg`,
        };
      } else if (service) {
        const design = (DESIGNS_BY_SERVICE[slug] || []).find((d) => d.slug === designSlug);
        if (design) {
          meta = {
            title: design.seoTitle || withBrand(design.title),
            description: clip(design.seoDescription || design.blurb),
            image: design.image,
          };
        }
      }
    }

    if (section === 'service-areas' && slug && !designSlug) {
      const city = CITY_PAGES.find((c) => c.slug === slug);
      if (city) {
        // Most searches that find these pages are "glass railings <city>",
        // so the title leads with railings.
        meta = {
          title: `Glass Railings & Showers in ${city.name}, BC | ${BRAND}`,
          description: clip(`Glass railings for stairs, decks and balconies, frameless showers, mirrors and custom glass installed in ${city.name} and across ${city.area}. Free estimates.`),
          image: cityShareImage(city),
        };
      }
    }

    if (section === 'articles' && slug && !designSlug) {
      const article = ARTICLES.find((a) => a.slug === slug);
      if (article && isPublished(article, now)) {
        meta = {
          title: article.seoTitle || `${article.title} | ${BRAND}`,
          description: clip(article.metaDescription || article.excerpt),
          image: article.heroImage,
          type: 'article',
        };
      }
    }
  }

  const page = {
    path,
    image: DEFAULT_IMAGE,
    type: 'website',
    noindex: false,
    ...(meta || NOT_FOUND),
  };
  // The site shows .webp photos, but some link previews (LinkedIn, older
  // apps) only accept JPEG, so shares point at the .jpg copy of each photo.
  return { ...page, image: page.image.replace(/\.webp$/, '.jpg') };
}

// Home > Services > Glass Railings > Spigot, as [{ name, path }], for the
// breadcrumb trail Google can show under a result. Only for pages below a
// section (services, designs, city pages, articles); returns [] for
// everything else.
const SECTION_NAMES = { services: 'Services', 'service-areas': 'Service Areas', articles: 'Articles' };

export function getBreadcrumbs(pathname, now = new Date()) {
  const path = normalizePath(pathname);
  const [, section, slug, designSlug] = path.split('/');
  if (!SECTION_NAMES[section] || !slug) return [];
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: SECTION_NAMES[section], path: `/${section}` },
  ];
  if (section === 'services') {
    const service = SERVICES.find((s) => s.slug === slug);
    if (!service) return [];
    crumbs.push({ name: service.title, path: `/services/${slug}` });
    if (designSlug) {
      const design = (DESIGNS_BY_SERVICE[slug] || []).find((d) => d.slug === designSlug);
      if (!design) return [];
      crumbs.push({ name: design.title, path });
    }
  } else if (section === 'service-areas') {
    const city = CITY_PAGES.find((c) => c.slug === slug);
    if (!city || designSlug) return [];
    crumbs.push({ name: city.name, path });
  } else {
    const article = ARTICLES.find((a) => a.slug === slug);
    if (!article || !isPublished(article, now)) return [];
    crumbs.push({ name: article.title, path });
  }
  return crumbs;
}

// Extra structured data for a page, beyond the business details in
// index.html: each city page describes the glass installation service in that
// city, linked to the business by its @id. Returns a list of JSON-LD objects.
export function getStructuredData(pathname) {
  const path = normalizePath(pathname);
  const [, section, slug, extra] = path.split('/');
  if (section === 'services' && slug && !extra) return getServiceStructuredData(path, slug);
  if (section !== 'service-areas' || !slug || extra) return [];
  const city = CITY_PAGES.find((c) => c.slug === slug);
  if (!city) return [];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `Glass installation in ${city.name}, BC`,
      serviceType: 'Glass installation',
      url: absoluteUrl(path),
      provider: { '@id': `${SITE_URL}/#business` },
      areaServed: { '@type': 'City', name: `${city.name}, BC` },
    },
  ];
}

// A service page with its own FAQ group (FAQ_GROUPS[].service) gets a
// FAQPage block for those questions. The railings page also describes the
// service itself, with every city we serve, since most searches that reach
// the site are "glass railings <city>".
function getServiceStructuredData(path, slug) {
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) return [];
  const schemas = [];
  // Pages with a serviceType (railings, showers) describe the service, every
  // city we serve and the systems/layouts offered.
  if (service.serviceType) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.serviceType,
      serviceType: service.serviceType,
      description: service.seoDescription || service.blurb,
      url: absoluteUrl(path),
      image: absoluteUrl(`/images/${service.cardImage}.jpg`),
      provider: { '@id': `${SITE_URL}/#business` },
      areaServed: CITY_PAGES.map((c) => ({ '@type': 'City', name: `${c.name}, BC` })),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: service.catalogName || service.title,
        itemListElement: (DESIGNS_BY_SERVICE[slug] || []).map((d) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: d.title, url: absoluteUrl(`${path}/${d.slug}`) },
        })),
      },
    });
  }
  const faqs = FAQ_GROUPS.filter((g) => g.service === slug).flatMap((g) => g.faqs);
  if (faqs.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return schemas;
}

// Date (YYYY-MM-DD) for a page's <lastmod> in the sitemap: the publish date
// for an article, and the newest published article for /articles. Other pages
// get none, since a made-up date is worse than no date for Google.
export function getLastModified(pathname, now = new Date()) {
  const path = normalizePath(pathname);
  const toDay = (iso) => {
    const d = new Date(iso);
    // Articles go live at midnight Vancouver time, so use the Vancouver date.
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Vancouver' }).format(d);
  };
  const published = ARTICLES.filter((a) => a.publishAt && isPublished(a, now));
  if (path === '/articles') {
    if (!published.length) return null;
    const newest = published.reduce((a, b) => (new Date(a.publishAt) > new Date(b.publishAt) ? a : b));
    return toDay(newest.publishAt);
  }
  const [, section, slug, extra] = path.split('/');
  if (section === 'articles' && slug && !extra) {
    const article = published.find((a) => a.slug === slug);
    return article ? toDay(article.updatedAt || article.publishAt) : null;
  }
  return null;
}

// Every page that should be in Google, for the sitemap and the build step.
// Articles are included only once their publishAt has passed.
export function getSitemapPaths(now = new Date()) {
  const paths = Object.keys(STATIC_PAGES);
  for (const service of SERVICES) {
    paths.push(`/services/${service.slug}`);
    for (const design of DESIGNS_BY_SERVICE[service.slug] || []) {
      paths.push(`/services/${service.slug}/${design.slug}`);
    }
  }
  for (const city of CITY_PAGES) paths.push(`/service-areas/${city.slug}`);
  for (const article of ARTICLES) {
    if (isPublished(article, now)) paths.push(`/articles/${article.slug}`);
  }
  return paths;
}

export const absoluteUrl = (path) => SITE_URL + (path === '/' ? '/' : path);
