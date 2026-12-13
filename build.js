// Static site generator for oluwakemi-site.
// Reads content/site.json (edited through the CMS at /admin) and writes dist/.
// Usage: node build.js
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));

// ---------- helpers ----------
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Anything still wrapped in [square brackets] is an unfilled placeholder and is left off the live page.
const isPlaceholder = (s) => typeof s !== 'string' || !s.trim() || /^\[.*\]$/.test(s.trim());
const real = (s) => (isPlaceholder(s) ? '' : s.trim());
const siteUrl = c.site.url.replace(/\/+$/, '');
const abs = (p) => `${siteUrl}/${p.replace(/^\/+/, '')}`;

const booking = real(c.contact.bookingLink);
const bookingHref = booking || '#contact';
const bookingAttrs = booking ? ' target="_blank" rel="noopener"' : '';
const cta = (label, cls = 'btn btn-gold') =>
  `<a class="${cls}" href="${esc(bookingHref)}"${bookingAttrs}>${esc(label)}</a>`;

const testimonials = (c.results.testimonials || []).filter((t) => !isPlaceholder(t.quote));
const hasResults = testimonials.length > 0;

const email = real(c.contact.email);
const whatsapp = real(c.contact.whatsapp);
const linkedin = real(c.contact.linkedin);
const instagram = real(c.contact.instagram);
const waDigits = whatsapp.replace(/[^\d]/g, '');
const linkedinUrl = linkedin && (/^https?:/.test(linkedin) ? linkedin : `https://www.linkedin.com/in/${linkedin.replace(/^\/+|\/+$/g, '')}`);
const instaHandle = instagram.replace(/^@/, '');
const instagramUrl = instagram && (/^https?:/.test(instagram) ? instagram : `https://www.instagram.com/${instaHandle}`);

const navLinks = c.nav.links.filter((l) => hasResults || l.href !== '#results');

// ---------- structured data ----------
const sameAs = [linkedinUrl, instagramUrl].filter(Boolean);
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: c.site.name,
      inLanguage: 'en',
      publisher: { '@id': `${siteUrl}/#person` },
    },
    {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: c.site.name,
      jobTitle: c.site.role,
      image: abs('images/kemi.jpg'),
      url: `${siteUrl}/`,
      description: c.site.description,
      knowsAbout: ['Personal branding', 'Brand strategy', 'Content strategy', 'Creator education', 'Personal brand clarity'],
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${siteUrl}/#service`,
      name: `${c.site.name}, ${c.site.role}`,
      url: `${siteUrl}/`,
      image: abs(c.site.ogImage),
      description: c.site.description,
      founder: { '@id': `${siteUrl}/#person` },
      areaServed: [{ '@type': 'Country', name: c.site.country }, 'Worldwide (online)'],
      ...(email ? { email } : {}),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Personal branding services',
        itemListElement: [
          {
            '@type': 'Offer',
            priceCurrency: c.offer.currencyCode,
            price: c.offer.priceNumber,
            itemOffered: {
              '@type': 'Service',
              name: c.offer.name,
              serviceType: 'Personal branding consultation',
              description: `${c.offer.duration} one-on-one session to define what you stand for, who you serve, and what you want to be known for.`,
              provider: { '@id': `${siteUrl}/#person` },
            },
          },
        ],
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: c.faq.items.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

// ---------- sections ----------
const logoSvg = `<svg class="badge-svg" viewBox="0 0 200 200" aria-hidden="true">
  <defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
  <text class="badge-text"><textPath href="#circ" startOffset="0">Become the name people think of first in your niche · Become the name people think of first in your niche ·</textPath></text>
</svg>`;

const header = `
<header class="site-header" id="top">
  <div class="wrap nav">
    <a class="brand" href="#top" aria-label="${esc(c.site.name)}, home">${esc(c.site.name)}</a>
    <nav id="primary-nav" class="nav-links" aria-label="Main">
      ${navLinks.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join('\n      ')}
      ${cta(c.nav.button, 'btn btn-green nav-cta')}
    </nav>
    <button class="nav-toggle" aria-expanded="false" aria-controls="primary-nav" aria-label="Open menu"><span></span><span></span></button>
  </div>
</header>`;

const hero = `
<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">${esc(c.hero.eyebrow)}</p>
      <h1 id="hero-title">${esc(c.hero.headline)}</h1>
      <p class="lede">${esc(c.hero.subheadline)}</p>
      <div class="btn-row">
        ${cta(c.hero.primaryButton, 'btn btn-green btn-lg')}
        <a class="btn btn-outline btn-lg" href="#session">${esc(c.hero.secondaryButton)}</a>
      </div>
      <p class="trust"><span class="dot" aria-hidden="true"></span>${esc(c.hero.trustLine)}</p>
    </div>
    <div class="hero-art">
      <div class="arch">
        <picture>
          <source type="image/webp" srcset="images/kemi-480.webp 480w, images/kemi-800.webp 800w, images/kemi-1024.webp 1024w" sizes="(min-width: 900px) 460px, 86vw">
          <img src="images/kemi.jpg" width="1024" height="1024" alt="${esc(c.hero.photoAlt)}" fetchpriority="high" decoding="async">
        </picture>
      </div>
      <div class="badge" aria-hidden="true">${logoSvg}<span class="badge-core">30+</span></div>
    </div>
  </div>
</section>`;

const proof = `
<section class="proof" aria-label="At a glance">
  <ul class="wrap proof-list">
    ${c.proof.map((p) => `<li>${esc(p)}</li>`).join('\n    ')}
  </ul>
</section>`;

const problem = `
<section class="section problem" id="problem" aria-labelledby="problem-title">
  <div class="wrap split">
    <div class="split-head">
      <p class="eyebrow eyebrow-green">${esc(c.problem.eyebrow)}</p>
      <h2 id="problem-title">${esc(c.problem.headline)}</h2>
    </div>
    <div class="split-body">
      <ul class="pain-list">
        ${c.problem.points.map((p) => `<li>${esc(p)}</li>`).join('\n        ')}
      </ul>
      <p class="closing">${esc(c.problem.closing)}</p>
    </div>
  </div>
</section>`;

const reframe = `
<section class="section reframe" aria-labelledby="reframe-title">
  <div class="wrap reframe-inner">
    <h2 id="reframe-title">${esc(c.reframe.headline)}</h2>
    <div class="reframe-text">
      ${c.reframe.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n      ')}
      ${cta(c.reframe.button, 'btn btn-gold btn-lg')}
    </div>
  </div>
</section>`;

const offer = `
<section class="section offer" id="session" aria-labelledby="offer-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow eyebrow-green">${esc(c.offer.eyebrow)}</p>
      <h2 id="offer-title">${esc(c.offer.headline)}</h2>
    </div>
    <div class="offer-grid">
      <ol class="steps">
        ${c.offer.steps
          .map(
            (s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`
          )
          .join('\n        ')}
      </ol>
      <div class="price-card">
        <h3 class="price-name">${esc(c.offer.name)}</h3>
        <p class="price"><span class="cur">${esc(c.offer.currency)}</span>${esc(c.offer.price)}<small>${esc(c.offer.priceNote)}</small></p>
        <p class="leave-title">${esc(c.offer.leaveWithTitle)}</p>
        <ul class="ticks">
          ${c.offer.leaveWith.map((l) => `<li>${esc(l)}</li>`).join('\n          ')}
        </ul>
        ${cta(c.offer.button, 'btn btn-green btn-block btn-lg')}
        <p class="note">${esc(c.offer.honestNote)}</p>
      </div>
    </div>
  </div>
</section>`;

const about = `
<section class="section about" id="about" aria-labelledby="about-title">
  <div class="wrap about-grid">
    <div class="about-photo">
      <picture>
        <source type="image/webp" srcset="images/kemi-480.webp 480w, images/kemi-800.webp 800w" sizes="(min-width: 900px) 440px, 86vw">
        <img src="images/kemi.jpg" width="1024" height="1024" alt="${esc(c.about.photoAlt)}" loading="lazy" decoding="async">
      </picture>
    </div>
    <div class="about-copy">
      <h2 id="about-title">${esc(c.about.headline)}</h2>
      ${c.about.paragraphs.filter((p) => !isPlaceholder(p)).map((p) => `<p>${esc(p)}</p>`).join('\n      ')}
    </div>
  </div>
</section>`;

const results = hasResults
  ? `
<section class="section results" id="results" aria-labelledby="results-title">
  <div class="wrap">
    <h2 id="results-title">${esc(c.results.headline)}</h2>
    <div class="quotes">
      ${testimonials
        .map(
          (t) => `<figure class="quote"><blockquote><p>${esc(t.quote)}</p></blockquote><figcaption><strong>${esc(real(t.name))}</strong>${
            [real(t.role), real(t.country)].filter(Boolean).length
              ? `<span>${esc([real(t.role), real(t.country)].filter(Boolean).join(' · '))}</span>`
              : ''
          }</figcaption></figure>`
        )
        .join('\n      ')}
    </div>
  </div>
</section>`
  : '';

const audience = `
<section class="section audience" aria-labelledby="aud-title">
  <div class="wrap">
    <h2 id="aud-title">${esc(c.audience.headline)}</h2>
    <div class="aud-grid">
      <div class="aud-col aud-yes">
        <h3>${esc(c.audience.forTitle)}</h3>
        <ul class="ticks">${c.audience.for.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      </div>
      <div class="aud-col aud-no">
        <h3>${esc(c.audience.notTitle)}</h3>
        <ul class="crosses">${c.audience.not.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>`;

const faq = `
<section class="section faq" id="faq" aria-labelledby="faq-title">
  <div class="wrap faq-grid">
    <h2 id="faq-title">${esc(c.faq.headline)}</h2>
    <div class="faq-list">
      ${c.faq.items
        .map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
        .join('\n      ')}
    </div>
  </div>
</section>`;

const finalCta = `
<section class="final" aria-labelledby="final-title">
  <div class="wrap final-inner">
    <h2 id="final-title">${esc(c.cta.headline)}</h2>
    <p>${esc(c.cta.text)}</p>
    <p class="final-close">${esc(c.cta.closing)}</p>
    ${cta(c.cta.button, 'btn btn-gold btn-lg')}
  </div>
</section>`;

const contactItems = [
  booking && `<li><span>Booking</span><a href="${esc(booking)}" target="_blank" rel="noopener">Book a session</a></li>`,
  email && `<li><span>Email</span><a href="mailto:${esc(email)}">${esc(email)}</a></li>`,
  waDigits && `<li><span>WhatsApp</span><a href="https://wa.me/${waDigits}" target="_blank" rel="noopener">${esc(whatsapp)}</a></li>`,
  linkedinUrl && `<li><span>LinkedIn</span><a href="${esc(linkedinUrl)}" target="_blank" rel="noopener me">View profile</a></li>`,
  instagramUrl && `<li><span>Instagram</span><a href="${esc(instagramUrl)}" target="_blank" rel="noopener me">@${esc(instaHandle)}</a></li>`,
].filter(Boolean);

const contact = `
<footer class="contact" id="contact">
  <div class="wrap contact-grid">
    <div>
      <h2>${esc(c.contact.headline)}</h2>
      ${contactItems.length ? '' : '<p class="muted">Booking details are on the way. Check back soon.</p>'}
    </div>
    ${contactItems.length ? `<ul class="contact-list">${contactItems.join('')}</ul>` : ''}
  </div>
  <div class="wrap legal"><p>© ${new Date().getFullYear()} ${esc(c.footer.copy)}</p></div>
</footer>`;

// ---------- page ----------
const title = c.site.title;
const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(c.site.description)}">
<meta name="keywords" content="${esc(c.site.keywords)}">
<meta name="author" content="${esc(c.site.name)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="theme-color" content="#23714b">
<link rel="canonical" href="${siteUrl}/">
<link rel="icon" href="images/favicon.svg" type="image/svg+xml">

<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(c.site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(c.site.description)}">
<meta property="og:url" content="${siteUrl}/">
<meta property="og:image" content="${abs(c.site.ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${esc(c.site.locale)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(c.site.description)}">
<meta name="twitter:image" content="${abs(c.site.ogImage)}">

<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
<link rel="preload" as="image" type="image/webp" href="images/kemi-800.webp" imagesrcset="images/kemi-480.webp 480w, images/kemi-800.webp 800w, images/kemi-1024.webp 1024w" imagesizes="(min-width: 900px) 460px, 86vw">
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&amp;display=swap">
<link rel="stylesheet" href="css/styles.css">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${header}
<main id="main">
${hero}
${proof}
${problem}
${reframe}
${offer}
${about}
${results}
${audience}
${faq}
${finalCta}
</main>
${contact}
<script src="js/main.js" defer></script>
</body>
</html>
`;

// ---------- write dist ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const copyDir = (from, to) => {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) {
    const s = path.join(from, f);
    const d = path.join(to, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else if (f !== 'source.jpg') fs.copyFileSync(s, d);
  }
};
copyDir(path.join(ROOT, 'css'), path.join(DIST, 'css'));
copyDir(path.join(ROOT, 'js'), path.join(DIST, 'js'));
copyDir(path.join(ROOT, 'images'), path.join(DIST, 'images'));
copyDir(path.join(ROOT, 'admin'), path.join(DIST, 'admin'));
copyDir(path.join(ROOT, 'content'), path.join(DIST, 'content'));

fs.writeFileSync(path.join(DIST, 'index.html'), page);
fs.writeFileSync(
  path.join(DIST, '404.html'),
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | ${esc(c.site.name)}</title><link rel="stylesheet" href="/css/styles.css"></head><body class="nf"><main class="nf-main"><h1>This page doesn't exist.</h1><p>Head back and find what you were looking for.</p><a class="btn btn-gold btn-lg" href="/">Go to the homepage</a></main></body></html>`
);
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`
);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
fs.writeFileSync(
  path.join(DIST, '_headers'),
  `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/images/*\n  Cache-Control: public, max-age=31536000, immutable\n/css/*\n  Cache-Control: public, max-age=86400\n/js/*\n  Cache-Control: public, max-age=86400\n`
);

console.log(`Built dist/ (${(page.length / 1024).toFixed(1)} KB html) · results section: ${hasResults ? 'shown' : 'hidden (no testimonials yet)'} · booking link: ${booking ? 'set' : 'not set'}`);
