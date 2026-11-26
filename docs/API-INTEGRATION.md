# Flight API integration

## Current mock

`js/services/flightService.js` is the only module that the UI uses to read flight data. It delegates to `js/data/generateFlights.js`, which creates 192 stable sample itineraries for dates in the next 90 days and simulates 300–700 ms network latency.

The UI depends on four service functions:

- `searchFlights(criteria)` returns matching itinerary records.
- `getFlightById(id)` returns one itinerary or `null`.
- `getPopularRoutes()` returns representative routes and indicative prices.
- `getAirports()` returns the airport lookup list.
- `getAirportByCode(code)` is a synchronous lookup helper used to label airport codes.

Each flight contains an ID, origin/destination codes and labels, ISO departure and arrival timestamps, duration in minutes, stop count, airline, aircraft, baggage allowance, TND price, remaining seats, and fare class.

## Replacing the mock

Replace the implementation inside `js/services/flightService.js` with calls to your own API while preserving the functions and data shape used by `js/ui/pages.js`. Keep provider-specific mapping, pagination, timeouts, and error handling inside that service. The UI should not call Amadeus, Kiwi/Tequila, or another provider directly.

**Never place provider API keys, client secrets, or private credentials in front-end JavaScript.** Browser code is public and inspectable. In production, create a server-side proxy/backend that stores credentials, validates and rate-limits requests, and returns only the fields required by the site. Review the provider’s terms, privacy requirements, caching rules, and fare-display requirements before launch.

The current search and booking flows are demonstrations: prices and seats are simulated, and submitting a booking request only prepares WhatsApp/e-mail text. It does not reserve a seat, charge a card, or transmit personal data to this website.
