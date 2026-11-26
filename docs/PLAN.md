# Safar Tunisie — implementation plan

## Architecture

- Static, dependency-free website served directly by a static host. Every page shares one header/footer shell and one small JavaScript application that renders page-specific content from `data-page`.
- Keep agency settings and fixed currency conversions in `js/config.js`; translations in `js/i18n.js`; content and seeded mock flights in `js/data/`; flight queries behind `js/services/flightService.js`.
- HTML pages remain individually addressable and SEO-friendly. Forms, filters, search parameters, and booking requests work entirely in the browser; requests hand off to WhatsApp, email, or print rather than processing payments.
- Use semantic landmarks, progressively enhanced controls, localStorage preferences, and CSS logical properties for French, Arabic (RTL), and English.

## File tree

```text
index.html, flights.html, packages.html, package.html, omra-hajj.html
destinations.html, destination.html, about.html, contact.html, 404.html
legal/{mentions-legales,cgv,privacy}.html
css/{tokens,base,layout,components,pages,rtl-overrides}.css
js/{config,i18n,main}.js
js/data/{airports,generateFlights,content}.js
js/services/flightService.js
js/ui/{shell,home,flights,content-pages}.js
js/utils/{dom,format}.js
data/{airports,flights,packages,destinations,i18n/{fr,ar,en}}.json
assets/{icons,img}/
docs/{PLAN,API-INTEGRATION,README-content-guide}.md
manifest.json, sitemap.xml, robots.txt, sw.js, README.md
```

## Design tokens

- Deep Mediterranean teal/blue for trust, terracotta for action, warm sand/ivory surfaces, and ink/slate text.
- Central CSS variables for colors, spacing, radii, shadows, typography, and content widths; explicit focus, hover, reduced-motion, and dark-mode states.
- Latin system sans-serif fallbacks and Cairo/Tajawal fallbacks for Arabic; responsive grid/flex layouts and logical spacing.

## Data model

- Agency config: display name, phone, messaging links, address/map, opening hours, social links, and fixed TND/EUR/USD exchange rates.
- Flight: stable ID, airport codes, ISO departure/arrival timestamps, duration, stop count, airline, aircraft, baggage, TND price, seats, and cabin/fare class.
- Package: stable ID, destination/category, duration, travel dates/month, price, itinerary, inclusions, and image description.
- Destination: stable ID, country, season/weather, indicative visa guidance, activities, and sample routes.
- Translation dictionaries use stable keys; UI content uses `data-i18n` where static and translation helpers for dynamic labels.

## Delivery phases

1. Foundation and shared responsive/i18n/currency shell.
2. Airport, seeded flight, package, and destination data/services.
3. Home search and destination/offer content.
4. Flight results, filters, booking-request flow.
5. Packages, pilgrimage, and destination details.
6. Agency, contact, legal, FAQ, and newsletter pages.
7. Accessibility, SEO, responsive, offline/static-host polish and checks.
8. Usage and API-integration documentation.
