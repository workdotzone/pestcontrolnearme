const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const path = require('path');
const { SitemapStream, streamToPromise } = require('sitemap');
const { Readable } = require('stream');
const nodemailer = require('nodemailer');
const services = require('./data/services');
// Attach the in-depth guide to each service and put its FAQs first (visible FAQs = FAQPage markup)
const serviceGuides = require('./data/service-guides');
const pageContent = require('./data/page-content');
const faqSchemaFrom = list => JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
for (const svc of services) {
  const g = serviceGuides[svc.slug];
  if (!g) continue;
  svc.guide = g;
  const seen = new Set(g.faqs.map(f => f.q.toLowerCase()));
  svc.faq = g.faqs.concat((svc.faq || []).filter(f => !seen.has(f.q.toLowerCase())));
}
const locations = require('./data/locations');
const cityClimate = require('./data/city-climate');
const cityLocal = require('./data/city-local');
const cityContent = require('./data/city-content');

// Two FAQs per city built from that city's own content (data/city-content + data/city-climate)
function cityFaqs(loc) {
  const c = cityContent[loc.slug];
  if (!c) return [];
  const titles = c.challenges.map(x => x[0].charAt(0).toLowerCase() + x[0].slice(1));
  const list = titles.slice(0, -1).join(', ') + ' and ' + titles[titles.length - 1];
  const zone = cityClimate.forCity(loc.slug);
  return [
    { q: 'What are the most common pest problems in ' + loc.name + '?',
      a: 'Common pest problems in ' + loc.name + ' include ' + list + '. ' + c.challenges[0][1] },
    { q: 'When is the best time for pest control in ' + loc.name + '?',
      a: (zone ? loc.name + ' has ' + zone.climate + '. ' : '') + c.advice }
  ];
}

const app = express();
const PORT = process.env.PORT || 3000;

// Date the site content was last meaningfully updated (sitemap <lastmod> and WebPage dateModified)
const SITE_UPDATED = '2026-12-28';

// Official social profiles – used in the footer and as schema.org "sameAs" entity links
const SOCIAL_LINKS = {
  facebook:  'https://www.facebook.com/Pestcontrolnearmemumbai/',
  instagram: 'https://www.instagram.com/pestcontrolnearme01/'
};
const SAME_AS = Object.values(SOCIAL_LINKS);

// One URL per page: 301 trailing-slash and upper-case variants to the canonical lower-case path.
// Asset paths (with a file extension) are left alone because image names are case-sensitive.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const p = req.path;
  if (/\.[a-z0-9]+$/i.test(p)) return next();
  let clean = p.length > 1 ? p.replace(/\/+$/, '') : p;
  clean = clean.toLowerCase();
  if (clean !== p) {
    const qs = req.originalUrl.slice(req.path.length);
    return res.redirect(301, (clean || '/') + qs);
  }
  next();
});

// Security & Performance Middleware
app.use(compression());
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://maps.googleapis.com", "https://www.googletagmanager.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      frameSrc: ["'self'", "https://maps.google.com", "https://www.google.com"],
      connectSrc: ["'self'"],
    },
  },
}));

// Static files
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '7d',
  etag: true,
  lastModified: true
}));

// Form parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Pass data to all views
app.use((req, res, next) => {
  res.locals.services = services;
  res.locals.locations = locations;
  res.locals.siteName = "PestControlNearMe";
  res.locals.siteUrl = "https://pestcontrolnearme.co";
  res.locals.phone = "+91 94533 94533";
  res.locals.phone2 = "+91 94533 94533";
  res.locals.email = "jitendra.gupta700@gmail.com";
  res.locals.currentPath = req.path;
  res.locals.siteUpdated = SITE_UPDATED;
  res.locals.socialLinks = SOCIAL_LINKS;
  res.locals.sameAs = SAME_AS;
  res.locals.cityClimate = cityClimate.forCity;
  res.locals.cityLocal = cityLocal;
  res.locals.cityContent = cityContent;
  res.locals.cityFaqs = cityFaqs;
  res.locals.pageContent = pageContent;
  res.locals.cityZones = cityClimate.zones;
  // Let Vercel's edge cache HTML near Indian visitors; browsers always revalidate.
  if (req.method === 'GET' || req.method === 'HEAD') res.set('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  next();
});

// Helper: Generate generic FAQ schema for pages using default FAQs
function getGenericFaqSchema(location) {
  const loc = location || 'Mumbai';
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "How much does pest control cost in " + loc + "?", "acceptedAnswer": { "@type": "Answer", "text": "Pest control costs in " + loc + " depend on the type of pest, property size, and treatment method. We offer transparent pricing with no hidden charges. Contact us for a free, customized quote." } },
      { "@type": "Question", "name": "Is pest control safe for my family and pets?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. We use low-toxicity products and tell you in advance how to prepare, how long to keep children and pets away, and when it is safe to return. We follow strict safety protocols." } },
      { "@type": "Question", "name": "How long does a pest control treatment take?", "acceptedAnswer": { "@type": "Answer", "text": "Treatment duration varies by service type and property size. Most standard residential treatments take 30–90 minutes. Our technician will inform you beforehand." } },
      { "@type": "Question", "name": "Do you provide a service guarantee?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, we provide a 3-month service guarantee on all treatments. If pests return within the guarantee period, we will re-treat at no extra cost." } },
      { "@type": "Question", "name": "Do I need to leave my home during treatment?", "acceptedAnswer": { "@type": "Answer", "text": "For most treatments, you do not need to vacate. However, for certain treatments like fumigation or fogging, we may request you stay away for a few hours." } },
      { "@type": "Question", "name": "How often should I get pest control done?", "acceptedAnswer": { "@type": "Answer", "text": "For most homes, quarterly treatments are recommended. High-risk properties or those with severe infestations may benefit from monthly service." } },
      { "@type": "Question", "name": "Are your technicians trained?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Our technicians are trained in pest identification, safe product handling and the treatment methods we use, and they follow set safety steps on every job." } },
      { "@type": "Question", "name": "Do you provide pest control for commercial properties?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, we offer specialized commercial pest control programs for offices, restaurants, hotels, hospitals, warehouses, and all types of commercial establishments." } }
    ]
  });
}

// ── HOME ──
app.get('/', (req, res) => {
  const page = {
    title: "Pest Control Near Me – Mumbai & 55+ Cities | Free Inspection",
    metaDesc: "Pest control in Mumbai for cockroach, termite, mosquito, rodent & bed bug problems. Same-day service, free inspection and a 3-month guarantee.",
    keywords: "pest control mumbai, pest control near me, cockroach control mumbai, termite control mumbai, mosquito control mumbai, rodent control mumbai, bed bug control mumbai",
    canonical: "https://pestcontrolnearme.co/",
    ogTitle: "Pest Control Near Me – Mumbai & 55+ Cities | Free Inspection",
    ogDesc: "Professional pest control in Mumbai for cockroaches, termites, mosquitoes, rodents and more. Same-day service & 3-month guarantee.",
    heroTitle: "Pest Control Services in Mumbai & Across India",
    heroSubtitle: "Inspection-led treatment for cockroaches, termites, mosquitoes, rodents & more – for homes and businesses",
    heroLocation: "Mumbai",
    geoRegion: "IN-MH",
    geoPlacename: "Mumbai",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "PestControlNearMe",
      "@id": "https://pestcontrolnearme.co/#localbusiness",
      "parentOrganization": { "@id": "https://pestcontrolnearme.co/#organization" },
      "sameAs": SAME_AS,
      "url": "https://pestcontrolnearme.co",
      "telephone": "+91-9453394533",
      "email": "jitendra.gupta700@gmail.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Mumbai",
        "addressLocality": "Mumbai",
        "addressRegion": "Maharashtra",
        "postalCode": "400001",
        "addressCountry": "IN"
      },
      "geo": { "@type": "GeoCoordinates", "latitude": 19.0760, "longitude": 72.8777 },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          "opens": "06:00",
          "closes": "22:00"
        }
      ],
      "priceRange": "₹₹",
      "image": "https://pestcontrolnearme.co/images/logo.png",
      "description": "Pest control company offering professional pest management services for homes and businesses.",
      "areaServed": {
        "@type": "Country",
        "name": "India"
      },
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Pest Control Services",
        "itemListElement": services.slice(0, 6).map(s => ({
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": s.name,
            "url": "https://pestcontrolnearme.co/services/" + s.slug
          }
        }))
      }
    }),
    faqSchema: getGenericFaqSchema('Mumbai'),
    breadcrumbs: [{ name: "Home", url: "/" }],
    mapEmbed: "https://maps.google.com/maps?q=Mumbai,Maharashtra&output=embed"
  };
  res.render('pages/home', { page });
});

// ── ABOUT ──
app.get('/about', (req, res) => {
  const page = {
    title: "About PestControlNearMe | Pest Control Company in Mumbai",
    metaDesc: "Meet PestControlNearMe, a Mumbai-based pest management company with trained technicians and service in 55+ Indian cities.",
    keywords: "about pest control company mumbai, pest control company history, PestControlNearMe about, pest control company india",
    canonical: "https://pestcontrolnearme.co/about",
    ogTitle: "About PestControlNearMe | India's Trusted Pest Control Company",
    ogDesc: "Professional pest management for homes and businesses across 55+ cities in India. Learn how we work.",
    heroTitle: "About PestControlNearMe",
    heroSubtitle: "Safe, professional pest management for homes and businesses",
    heroLocation: "Mumbai",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://pestcontrolnearme.co/#organization",
      "name": "PestControlNearMe",
      "url": "https://pestcontrolnearme.co",
      "sameAs": SAME_AS,
      "logo": "https://pestcontrolnearme.co/images/logo.png",
      "description": "Professional pest control company serving homes and businesses across 55+ cities in India.",
      "foundingLocation": {
        "@type": "Place",
        "name": "Mumbai, Maharashtra, India"
      },
      "numberOfEmployees": {
        "@type": "QuantitativeValue",
        "minValue": 200
      },
      "areaServed": {
        "@type": "Country",
        "name": "India"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+91-9453394533",
        "contactType": "customer service",
        "areaServed": "IN",
        "availableLanguage": ["English", "Hindi"]
      }
    }),
    breadcrumbs: [{ name: "Home", url: "/" }, { name: "About Us", url: "/about" }]
  };
  res.render('pages/about', { page });
});

// ── CONTACT ──
app.get('/contact', (req, res) => {
  const page = {
    title: "Contact Pest Control Mumbai | Free Inspection & Quote",
    metaDesc: "Contact PestControlNearMe in Mumbai for free inspection and instant quote. Call +91 94533 94533 or fill our online form. Same-day service available.",
    keywords: "contact pest control mumbai, pest control phone number mumbai, pest control quote mumbai, free pest inspection mumbai",
    canonical: "https://pestcontrolnearme.co/contact",
    ogTitle: "Contact PestControlNearMe | Free Inspection & Instant Quote",
    ogDesc: "Get a free pest inspection and instant quote. Call +91 94533 94533 or fill our online form. Same-day response!",
    heroTitle: "Contact Us – Free Pest Inspection",
    heroSubtitle: "Get a Free Quote Within 30 Minutes – Same Day Service Available",
    heroLocation: "Mumbai",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "PestControlNearMe",
      "url": "https://pestcontrolnearme.co",
      "telephone": "+91-9453394533",
      "email": "jitendra.gupta700@gmail.com",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Mumbai",
        "addressRegion": "Maharashtra",
        "postalCode": "400001",
        "addressCountry": "IN"
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          "opens": "06:00",
          "closes": "22:00"
        }
      ],
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+91-9453394533",
        "contactType": "customer service",
        "areaServed": "IN",
        "availableLanguage": ["English", "Hindi"]
      }
    }),
    faqSchema: faqSchemaFrom(pageContent.faqs.contact),
    breadcrumbs: [{ name: "Home", url: "/" }, { name: "Contact", url: "/contact" }]
  };
  res.render('pages/contact', { page, query: req.query });
});

// ── CONTACT FORM → EMAIL (Gmail SMTP with a Google App Password) ──
// Vercel environment variables (never commit these):
//   GMAIL_USER          required – the Gmail address that sends, e.g. jitendra.gupta700@gmail.com
//   GMAIL_APP_PASSWORD  required – 16-character App Password (needs 2-Step Verification on that account)
// Every enquiry goes to this address.
const ENQUIRY_EMAIL = 'jitendra.gupta700@gmail.com';
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (v, n) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);   // single-line fields

let mailer = null; // created on first use so a missing config never breaks page rendering
function getMailer() {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) throw new Error('GMAIL_USER / GMAIL_APP_PASSWORD not set');
  if (!mailer) {
    mailer = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, '') },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000
    });
  }
  return mailer;
}

async function sendLeadEmail(lead) {
  const rows = [
    ['Name', lead.name], ['Phone', lead.phone], ['Email', lead.email || '—'], ['Service', lead.service],
    ['City', lead.city], ['Details', lead.message || '—'], ['Page', lead.page], ['Received', lead.received]
  ];
  await getMailer().sendMail({
    from: { name: 'PestControlNearMe Website', address: process.env.GMAIL_USER },
    to: ENQUIRY_EMAIL,
    replyTo: lead.email || undefined,
    // Details after the dash keep Gmail from stacking different customers into one conversation
    subject: `New enquiry from Pest Control Near Me – ${lead.name}, ${lead.service}${lead.city ? ' in ' + lead.city : ''}`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: '<h2>New pest control enquiry</h2><table cellpadding="6" style="border-collapse:collapse">' +
      rows.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`).join('') +
      `</table><p><a href="tel:${escapeHtml(lead.phone.replace(/\s/g, ''))}">Call ${escapeHtml(lead.name)}</a></p>`
  });
}

app.post('/contact', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const b = req.body || {};
  // Honeypot: real visitors never see or fill this field
  if (b.website) return res.redirect(303, '/contact?success=1');

  const digits = String(b.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  const serviceObj = services.find(s => s.slug === b.service);
  const lead = {
    name: clip(b.name, 100),
    phone: digits.length === 10 ? '+91 ' + digits : '',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(b.email || '').trim()) ? clip(b.email, 200) : '',
    service: serviceObj ? serviceObj.name : (b.service === 'general' ? 'General Pest Inspection' : clip(b.service, 100) || 'Service not specified'),
    city: clip(b.city, 100),
    message: String(b.message || '').trim().slice(0, 2000),
    page: clip(req.get('referer'), 300) || '/contact',
    received: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST'
  };
  if (!lead.name || !lead.phone) return res.redirect(303, '/contact?error=invalid#contact-form');

  try {
    await sendLeadEmail(lead);
    res.redirect(303, '/contact?success=1');
  } catch (err) {
    // Keep the lead in the server logs so it is never lost, then ask the visitor to call.
    console.error('[contact] email failed:', err.message, 'LEAD', JSON.stringify(lead));
    res.redirect(303, '/contact?error=send#contact-form');
  }
});

// ── SERVICES LISTING ──
app.get('/services', (req, res) => {
  const page = {
    title: "Pest Control Services in Mumbai | All 19 Treatments",
    metaDesc: "Explore all 19 pest control services in Mumbai – cockroach, termite, mosquito, rodent, bed bug, ant, fly control & more. Professional & affordable. Call now!",
    keywords: "pest control services mumbai, all pest control services near me, cockroach control, termite control, mosquito control, rodent control, bed bug control",
    canonical: "https://pestcontrolnearme.co/services",
    ogTitle: "19 Professional Pest Control Services | PestControlNearMe Mumbai",
    ogDesc: "Complete pest management solutions – cockroach, termite, mosquito, rodent, bed bug & more. Professional & affordable.",
    heroTitle: "Our Pest Control Services",
    heroSubtitle: "Comprehensive Pest Management Solutions for Every Need",
    heroLocation: "Mumbai",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Pest Control Services by PestControlNearMe",
      "description": "Complete list of 19 professional pest control services offered across India.",
      "numberOfItems": services.length,
      "itemListElement": services.map((s, i) => ({
        "@type": "ListItem",
        "position": i + 1,
        "name": s.name,
        "url": "https://pestcontrolnearme.co/services/" + s.slug
      }))
    }),
    faqSchema: faqSchemaFrom(pageContent.faqs.services),
    breadcrumbs: [{ name: "Home", url: "/" }, { name: "Services", url: "/services" }]
  };
  res.render('pages/services', { page });
});

// ── SERVICE DETAIL PAGES ──
app.get('/services/:slug', (req, res) => {
  const service = services.find(s => s.slug === req.params.slug);
  if (!service) return res.status(404).render('pages/404', {
    page: { title: "404 – Page Not Found | PestControlNearMe", metaDesc: "The page you are looking for does not exist.", breadcrumbs: [], noindex: true }
  });

  const page = {
    title: service.metaTitle,
    metaDesc: service.metaDesc,
    keywords: service.keywords,
    canonical: `https://pestcontrolnearme.co/services/${service.slug}`,
    ogTitle: service.metaTitle,
    ogDesc: service.metaDesc,
    heroTitle: service.heroTitle,
    heroSubtitle: service.heroSubtitle,
    heroLocation: "Mumbai",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Services", url: "/services" },
      { name: service.name, url: `/services/${service.slug}` }
    ],
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      "name": service.name + " in Mumbai",
      "description": service.metaDesc,
      "url": "https://pestcontrolnearme.co/services/" + service.slug,
      "provider": {
        "@type": "LocalBusiness",
        "@id": "https://pestcontrolnearme.co/#localbusiness",
        "name": "PestControlNearMe",
        "url": "https://pestcontrolnearme.co",
        "telephone": "+91-9453394533",
        "image": "https://pestcontrolnearme.co/images/logo.png",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Mumbai",
          "addressRegion": "Maharashtra",
          "addressCountry": "IN"
        }
      },
      "areaServed": { "@type": "City", "name": "Mumbai" },
      "serviceType": "Pest Control",
      "category": service.name
    }),
    faqSchema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": service.faq.map(f => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    })
  };
  res.render('pages/service-detail', { page, service });
});

// ── LOCATION PAGES — individual route per city ──
app.get('/pest-control-in/mumbai', (req, res) => res.render('pages/locations/mumbai'));
app.get('/pest-control-in/delhi', (req, res) => res.render('pages/locations/delhi'));
app.get('/pest-control-in/bangalore', (req, res) => res.render('pages/locations/bangalore'));
app.get('/pest-control-in/hyderabad', (req, res) => res.render('pages/locations/hyderabad'));
app.get('/pest-control-in/chennai', (req, res) => res.render('pages/locations/chennai'));
app.get('/pest-control-in/kolkata', (req, res) => res.render('pages/locations/kolkata'));
app.get('/pest-control-in/pune', (req, res) => res.render('pages/locations/pune'));
app.get('/pest-control-in/ahmedabad', (req, res) => res.render('pages/locations/ahmedabad'));
app.get('/pest-control-in/jaipur', (req, res) => res.render('pages/locations/jaipur'));
app.get('/pest-control-in/lucknow', (req, res) => res.render('pages/locations/lucknow'));
app.get('/pest-control-in/kanpur', (req, res) => res.render('pages/locations/kanpur'));
app.get('/pest-control-in/nagpur', (req, res) => res.render('pages/locations/nagpur'));
app.get('/pest-control-in/indore', (req, res) => res.render('pages/locations/indore'));
app.get('/pest-control-in/thane', (req, res) => res.render('pages/locations/thane'));
app.get('/pest-control-in/bhopal', (req, res) => res.render('pages/locations/bhopal'));
app.get('/pest-control-in/visakhapatnam', (req, res) => res.render('pages/locations/visakhapatnam'));
app.get('/pest-control-in/patna', (req, res) => res.render('pages/locations/patna'));
app.get('/pest-control-in/vadodara', (req, res) => res.render('pages/locations/vadodara'));
app.get('/pest-control-in/ghaziabad', (req, res) => res.render('pages/locations/ghaziabad'));
app.get('/pest-control-in/ludhiana', (req, res) => res.render('pages/locations/ludhiana'));
app.get('/pest-control-in/agra', (req, res) => res.render('pages/locations/agra'));
app.get('/pest-control-in/nashik', (req, res) => res.render('pages/locations/nashik'));
app.get('/pest-control-in/faridabad', (req, res) => res.render('pages/locations/faridabad'));
app.get('/pest-control-in/meerut', (req, res) => res.render('pages/locations/meerut'));
app.get('/pest-control-in/rajkot', (req, res) => res.render('pages/locations/rajkot'));
app.get('/pest-control-in/varanasi', (req, res) => res.render('pages/locations/varanasi'));
app.get('/pest-control-in/aurangabad', (req, res) => res.render('pages/locations/aurangabad'));
app.get('/pest-control-in/amritsar', (req, res) => res.render('pages/locations/amritsar'));
app.get('/pest-control-in/navi-mumbai', (req, res) => res.render('pages/locations/navi-mumbai'));
app.get('/pest-control-in/prayagraj', (req, res) => res.render('pages/locations/prayagraj'));
app.get('/pest-control-in/ranchi', (req, res) => res.render('pages/locations/ranchi'));
app.get('/pest-control-in/howrah', (req, res) => res.render('pages/locations/howrah'));
app.get('/pest-control-in/coimbatore', (req, res) => res.render('pages/locations/coimbatore'));
app.get('/pest-control-in/jabalpur', (req, res) => res.render('pages/locations/jabalpur'));
app.get('/pest-control-in/gwalior', (req, res) => res.render('pages/locations/gwalior'));
app.get('/pest-control-in/vijayawada', (req, res) => res.render('pages/locations/vijayawada'));
app.get('/pest-control-in/jodhpur', (req, res) => res.render('pages/locations/jodhpur'));
app.get('/pest-control-in/madurai', (req, res) => res.render('pages/locations/madurai'));
app.get('/pest-control-in/raipur', (req, res) => res.render('pages/locations/raipur'));
app.get('/pest-control-in/kota', (req, res) => res.render('pages/locations/kota'));
app.get('/pest-control-in/chandigarh', (req, res) => res.render('pages/locations/chandigarh'));
app.get('/pest-control-in/guwahati', (req, res) => res.render('pages/locations/guwahati'));
app.get('/pest-control-in/solapur', (req, res) => res.render('pages/locations/solapur'));
app.get('/pest-control-in/hubli', (req, res) => res.render('pages/locations/hubli'));
app.get('/pest-control-in/tiruchirappalli', (req, res) => res.render('pages/locations/tiruchirappalli'));
app.get('/pest-control-in/bareilly', (req, res) => res.render('pages/locations/bareilly'));
app.get('/pest-control-in/mysore', (req, res) => res.render('pages/locations/mysore'));
app.get('/pest-control-in/thiruvananthapuram', (req, res) => res.render('pages/locations/thiruvananthapuram'));
app.get('/pest-control-in/tiruppur', (req, res) => res.render('pages/locations/tiruppur'));
app.get('/pest-control-in/gurgaon', (req, res) => res.render('pages/locations/gurgaon'));
app.get('/pest-control-in/noida', (req, res) => res.render('pages/locations/noida'));
app.get('/pest-control-in/bhubaneswar', (req, res) => res.render('pages/locations/bhubaneswar'));
app.get('/pest-control-in/kochi', (req, res) => res.render('pages/locations/kochi'));
app.get('/pest-control-in/salem', (req, res) => res.render('pages/locations/salem'));
app.get('/pest-control-in/surat', (req, res) => res.render('pages/locations/surat'));
app.get('/pest-control-in/mira-road', (req, res) => res.render('pages/locations/mira-road'));

// ── ALL LOCATIONS PAGE ──
app.get('/locations', (req, res) => {
  const page = {
    faqSchema: faqSchemaFrom(pageContent.faqs.locations),
    title: "Pest Control Services in 55+ Indian Cities | Locations",
    metaDesc: "PestControlNearMe provides professional pest control services across 55+ cities in India. Find expert pest control near you today! Same-day service available.",
    keywords: "pest control near me india, pest control all cities india, pest control services india, pest control company india",
    canonical: "https://pestcontrolnearme.co/locations",
    ogTitle: "Pest Control in 55+ Cities Across India | PestControlNearMe",
    ogDesc: "Professional pest control in 55+ cities. Find expert pest control near you. Same-day service & 3-month guarantee.",
    heroTitle: "Our Service Locations Across India",
    heroSubtitle: "Professional Pest Control in 55+ Cities Across India",
    heroLocation: "India",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "PestControlNearMe Service Locations",
      "description": "Professional pest control services available in 55+ cities across India.",
      "numberOfItems": locations.length,
      "itemListElement": locations.map((l, i) => ({
        "@type": "ListItem",
        "position": i + 1,
        "name": "Pest Control in " + l.name,
        "url": "https://pestcontrolnearme.co/pest-control-in/" + l.slug
      }))
    }),
    breadcrumbs: [{ name: "Home", url: "/" }, { name: "Locations", url: "/locations" }]
  };
  res.render('pages/locations', { page });
});

// ── PRIVACY POLICY ──
app.get('/privacy-policy', (req, res) => {
  const page = {
    title: "Privacy Policy | PestControlNearMe",
    metaDesc: "Read PestControlNearMe's privacy policy. Learn how we collect, use, and protect your personal information when you use our pest control services.",
    keywords: "privacy policy pest control, PestControlNearMe privacy",
    canonical: "https://pestcontrolnearme.co/privacy-policy",
    ogTitle: "Privacy Policy | PestControlNearMe",
    ogDesc: "Learn how PestControlNearMe collects, uses, and protects your personal information.",
    heroTitle: "Privacy Policy",
    heroSubtitle: "How We Protect Your Personal Information",
    heroLocation: "India",
    breadcrumbs: [{ name: "Home", url: "/" }, { name: "Privacy Policy", url: "/privacy-policy" }]
  };
  res.render('pages/privacy-policy', { page });
});

// ── TERMS AND CONDITIONS ──
app.get('/terms-and-conditions', (req, res) => {
  const page = {
    title: "Terms and Conditions | PestControlNearMe",
    metaDesc: "Read the terms and conditions for using PestControlNearMe's pest control services. Service guarantee, payment terms, and cancellation policy.",
    keywords: "terms and conditions pest control, PestControlNearMe terms",
    canonical: "https://pestcontrolnearme.co/terms-and-conditions",
    ogTitle: "Terms and Conditions | PestControlNearMe",
    ogDesc: "Terms and conditions for PestControlNearMe's pest control services.",
    heroTitle: "Terms & Conditions",
    heroSubtitle: "Service Terms, Guarantee Policy & Conditions of Use",
    heroLocation: "India",
    breadcrumbs: [{ name: "Home", url: "/" }, { name: "Terms & Conditions", url: "/terms-and-conditions" }]
  };
  res.render('pages/terms-and-conditions', { page });
});

// ── SITEMAP ──
app.get('/sitemap.xml', async (req, res) => {
  try {
    res.header('Content-Type', 'application/xml');
    res.header('Cache-Control', 'public, max-age=86400'); // cache 24h

    // Static lastmod per page type — prevents Google ignoring unreliable dynamic dates
    const lastmodCore      = SITE_UPDATED; // home, about, contact, services, locations listing
    const lastmodServices  = SITE_UPDATED; // individual service detail pages
    const lastmodLocations = SITE_UPDATED; // individual city location pages

    const links = [
      // ── Core pages ──
      { url: '/',                    changefreq: 'daily',   priority: 1.0,  lastmod: lastmodCore },
      { url: '/services',            changefreq: 'weekly',  priority: 0.95, lastmod: lastmodCore },
      { url: '/locations',           changefreq: 'weekly',  priority: 0.95, lastmod: lastmodCore },
      { url: '/about',               changefreq: 'monthly', priority: 0.7,  lastmod: lastmodCore },
      { url: '/contact',             changefreq: 'monthly', priority: 0.7,  lastmod: lastmodCore },
      { url: '/privacy-policy',      changefreq: 'yearly',  priority: 0.2,  lastmod: lastmodCore },
      { url: '/terms-and-conditions',changefreq: 'yearly',  priority: 0.2,  lastmod: lastmodCore },

      // ── Service detail pages (19 pages) ──
      ...services.map(s => ({
        url: `/services/${s.slug}`,
        changefreq: 'weekly',
        priority: 0.85,
        lastmod: lastmodServices
      })),

      // ── City location pages (56 pages) ──
      ...locations.map(l => ({
        url: `/pest-control-in/${l.slug}`,
        changefreq: 'weekly',
        priority: 0.9,
        lastmod: lastmodLocations
      }))
    ];

    const stream = new SitemapStream({ hostname: 'https://pestcontrolnearme.co' });
    const data = await streamToPromise(Readable.from(links).pipe(stream));
    res.send(data.toString());
  } catch (e) {
    res.status(500).end();
  }
});

// ── ROBOTS ──
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`# PestControlNearMe – robots.txt
# https://pestcontrolnearme.co

User-agent: *
Allow: /

# Block form submission result URLs (not indexable content)
Disallow: /contact?
Disallow: /*?success=

# Block non-existent internal paths
Disallow: /private/
Disallow: /admin/
Disallow: /api/

# Sitemap
Sitemap: https://pestcontrolnearme.co/sitemap.xml

# AI search / answer engines: plain-text site summary at https://pestcontrolnearme.co/llms.txt
`);
});

// ── LLMS.TXT — plain-text map of the site for AI search & answer engines ──
app.get('/llms.txt', (req, res) => {
  const site = 'https://pestcontrolnearme.co';
  const lines = [
    '# PestControlNearMe',
    '',
    '> Professional pest control for homes and businesses across 55+ Indian cities, headquartered in Mumbai. ' +
      'Services include cockroach, termite, mosquito, rodent and bed bug control. Same-day service, free inspection, ' +
      '3-month service guarantee. Phone: ' + res.locals.phone + '. Hours: Monday–Sunday, 6:00 AM–10:00 PM IST.',
    '',
    '## Key pages',
    '- [Home](' + site + '/): Overview of services, process and FAQs',
    '- [All services](' + site + '/services): ' + services.length + ' pest control treatments',
    '- [Service locations](' + site + '/locations): ' + locations.length + ' cities served',
    '- [About](' + site + '/about): Company background',
    '- [Contact](' + site + '/contact): Free inspection and quote',
    '- [Facebook](' + SOCIAL_LINKS.facebook + '): Official Facebook page',
    '- [Instagram](' + SOCIAL_LINKS.instagram + '): Official Instagram profile',
    '',
    '## Services',
    ...services.map(sv => '- [' + sv.name + '](' + site + '/services/' + sv.slug + '): ' + sv.shortDesc),
    '',
    '## Cities',
    ...locations.map(l => '- [Pest Control in ' + l.name + '](' + site + '/pest-control-in/' + l.slug + '): ' + l.name + ', ' + l.state),
    '',
    '## Optional',
    '- [Privacy policy](' + site + '/privacy-policy)',
    '- [Terms and conditions](' + site + '/terms-and-conditions)',
    ''
  ];
  res.type('text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=86400');
  res.send(lines.join('\n'));
});

// 404
app.use((req, res) => {
  res.status(404).render('pages/404', {
    page: { title: "404 – Page Not Found | PestControlNearMe", metaDesc: "The page you are looking for does not exist. Browse our pest control services or contact us for help.", keywords: "", breadcrumbs: [], noindex: true }
  });
});

app.listen(PORT, () => {
  console.log(`✅ PestControlNearMe server running at http://localhost:${PORT}`);
});

module.exports = app;
