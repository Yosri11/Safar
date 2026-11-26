# Safar Tunisie

A responsive, static travel-agency website built with HTML, CSS, and vanilla JavaScript modules. It includes multilingual presentation (French, Arabic/RTL, English), currency display, Tunisian airport search, seeded mock flights, sample packages and destinations, and WhatsApp/e-mail booking-request handoff.

## Run locally

Because this project uses browser ES modules and same-origin JSON files, serve the folder over HTTP rather than opening `index.html` directly in a browser. No backend, npm install, build step, or external JavaScript dependency is required.

- VS Code: open this folder and use the Live Server extension on `index.html`.
- Python: run `python -m http.server 8000` in the project folder, then open `http://localhost:8000`.
- Any static web server can serve the files as-is.

Internet access is needed for the remote Unsplash photos, Google Maps embed, and WhatsApp/Messenger links. The site itself has no API/backend dependency.

## Pages

- `index.html`: home, trip search, destinations, sample fares, offers, FAQ, and newsletter form.
- `flights.html`: mock flight results, filters, flexible dates, and booking request dialog.
- `packages.html` / `package.html`: package catalogue and itinerary detail.
- `omra-hajj.html`: sample pilgrimage programs and inquiry form.
- `destinations.html` / `destination.html`: destination cards and guide details.
- `about.html`, `contact.html`, `legal/*.html`, and `404.html`: agency, contact, legal and not-found pages.

## Content and settings

See [docs/README-content-guide.md](docs/README-content-guide.md) for the source files, content fields, and production replacement checklist. Change the agency contact data and fixed exchange rates in `js/config.js`. Language, currency, last search, and draft request preferences are stored in the browser's localStorage.

## Mock flights and production API

Flights are generated deterministically for the next 90 days by `js/data/generateFlights.js`. All UI data access goes through `js/services/flightService.js`; the mock can be replaced there without coupling the UI to a provider. Read [docs/API-INTEGRATION.md](docs/API-INTEGRATION.md) before integrating a live flight API.

Do not expose API keys or secrets in browser code. A production integration needs a server-side proxy/backend with credential storage, validation, and rate limiting. The current site simulates results and only prepares a WhatsApp or e-mail request; no seat is reserved and no payment is processed.

## Deployment

Upload the folder without building to Netlify, GitHub Pages, cPanel, or another static host. Preserve the directory structure and configure the host to serve `404.html` for missing routes if supported. Before launch, replace the sample agency address and contact information, canonical domain, testimonials, Unsplash URLs, and legal text; review visa guidance and package prices; and test messaging and map links.

## Security and privacy

Static-site hosting is recommended over serving files through a custom application. For production, configure an HTTP Content-Security-Policy header appropriate to the final image, map, and messaging providers; the policy should restrict scripts to the site and avoid unsafe inline scripts. Do not collect passport copies or payment details through this demonstration. Review the [privacy page](legal/privacy.html) and update it to match the final hosting and analytics configuration.
