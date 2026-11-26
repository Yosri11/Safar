import { config } from "../config.js";
import { currentLanguage, translate } from "../i18n.js";
import { destinations, packages } from "../data/content.js";
import { getAirportByCode, getAirportOptions, getFlightById, getPopularRoutes, searchFlights } from "../services/flightService.js";
import { formatPrice } from "../utils/format.js";

const main = () => document.querySelector("#main-content");
const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const localDate = (offset = 1) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const safeImage = (value) => {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.hostname !== "images.unsplash.com") {
    throw new TypeError("Image content must use the approved Unsplash host.");
  }
  return url.href;
};
const imageVariant = (value, width, crop) => {
  const url = new URL(safeImage(value));
  url.searchParams.set("w", String(width));
  url.searchParams.set("crop", crop);
  return url.href;
};
const pageHero = (title, text) => `<section class="page-hero"><div class="container"><p class="eyebrow">SAFAR TUNISIE</p><h1>${esc(title)}</h1><p>${esc(text)}</p></div></section>`;
const destinationCard = (place) => `<a class="destination-card" href="destination.html?id=${encodeURIComponent(place.id)}" style="background-image:linear-gradient(180deg,transparent 35%,rgba(0,0,0,.25)),url('${esc(safeImage(place.image))}')" aria-label="${esc(place.name)} — ${esc(place.city)}"><div><span>${esc(place.country)}</span><h3>${esc(place.name)}</h3></div></a>`;
const packageCard = (item) => `<article class="card offer-card">
  <img class="offer-card__image" src="${esc(safeImage(item.image))}" alt="${esc(item.imageAlt)}" width="640" height="360" loading="lazy">
  <div class="offer-card__body"><span class="badge">${esc(item.type)} · ${item.duration} jours</span>
    <h3>${esc(item.title)}</h3><p>${esc(item.destination)} · ${esc(item.month)}</p>
    <div class="offer-card__price">${translate("fromPrice")} ${formatPrice(item.price)} <small>/ personne</small></div>
    <a class="button button--outline button--small" href="package.html?id=${encodeURIComponent(item.id)}">${translate("details")}</a>
  </div></article>`;
const iconFeature = (symbol, heading, text) => `<article class="feature"><span class="feature__icon" aria-hidden="true">${symbol}</span><h3>${heading}</h3><p>${text}</p></article>`;

function renderHome() {
  const featured = packages.slice(0, 4);
  const places = destinations.slice(0, 4);
  main().innerHTML = `
    <section class="hero"><div class="container hero__content">
      <p class="eyebrow" data-i18n="heroEyebrow">${translate("heroEyebrow")}</p>
      <h1 data-i18n="heroTitle">${translate("heroTitle")}</h1>
      <p data-i18n="heroText">${translate("heroText")}</p>
      <a class="button button--accent" href="packages.html">${translate("allOffers")} <span aria-hidden="true">→</span></a>
    </div></section>
    <section class="container search-panel" aria-label="Recherche de voyage">
      <div class="search-tabs" role="tablist" aria-label="Type de recherche">
        <button id="tab-flights" role="tab" aria-controls="search-tab-content" aria-selected="true" data-tab="flights">${translate("flights")}</button>
        <button id="tab-packages" role="tab" aria-controls="search-tab-content" aria-selected="false" data-tab="packages">${translate("packages")}</button>
        <button id="tab-pilgrimage" role="tab" aria-controls="search-tab-content" aria-selected="false" data-tab="pilgrimage">${translate("pilgrimage")}</button>
        <button id="tab-hotels" role="tab" aria-controls="search-tab-content" aria-selected="false" data-tab="hotels">${translate("hotels")}</button>
      </div>
      <div class="search-tab-content" id="search-tab-content" role="tabpanel" aria-labelledby="tab-flights"></div>
    </section>
    <section class="section"><div class="container">
      <div class="section-heading"><p class="eyebrow">À DÉCOUVRIR</p><h2 data-i18n="popular">${translate("popular")}</h2><p data-i18n="popularSub">${translate("popularSub")}</p></div>
      <div class="destination-grid">${places.map(destinationCard).join("")}</div>
    </div></section>
    <section class="section section--sand"><div class="container">
      <div class="section-heading"><p class="eyebrow">INSPIRATION DU MOMENT</p><h2 data-i18n="deals">${translate("deals")}</h2><p>Des idées bien choisies pour votre prochaine parenthèse.</p></div>
      <div class="offer-carousel" aria-label="Offres de dernière minute">
        <button class="carousel-control carousel-control--previous" type="button" aria-label="Offres précédentes">‹</button>
        <div class="offer-carousel__track" id="deal-track">${featured.map(packageCard).join("")}</div>
        <button class="carousel-control carousel-control--next" type="button" aria-label="Offres suivantes">›</button>
      </div>
      <p class="section-action"><a class="button button--primary" href="packages.html">${translate("allOffers")}</a></p>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-heading"><p class="eyebrow">AU DÉPART DE TUNISIE</p><h2>Quelques idées de vols</h2><p>Tarifs de démonstration par personne, à confirmer selon les dates et disponibilités.</p></div>
      <div class="route-board" id="popular-routes" aria-live="polite"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>
    </div></section>
    <section class="section section--sand"><div class="container content-layout">
      <div><p class="eyebrow">UN VOYAGE QUI A DU SENS</p><h2>Omra & Hajj, avec un accompagnement attentif</h2><p>Préparez vos dates, formalités et préférences d’hébergement avec une équipe disponible pour répondre à vos questions.</p><a class="button button--primary" href="omra-hajj.html">Découvrir nos programmes</a></div>
      <div class="package-grid package-grid--compact">${packages.filter((item) => item.type === "Omra").slice(0, 1).map(packageCard).join("")}</div>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-heading"><p class="eyebrow">LA TUNISIE AUTREMENT</p><h2>Été à Djerba, puis cap sur le Sahara</h2><p>Une parenthèse au bord de l’eau ou une escapade sous le ciel du Sud tunisien.</p></div>
      <div class="package-grid">${packages.filter((item) => ["Djerba", "Douz"].includes(item.destination)).map(packageCard).join("")}</div>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-heading"><p class="eyebrow">NOTRE PROMESSE</p><h2 data-i18n="why">${translate("why")}</h2></div>
      <div class="feature-grid">${iconFeature("✦","Une équipe à l’écoute","Des conseillers basés en Tunisie vous accompagnent avant, pendant et après votre réservation.")}${iconFeature("⌖","Des départs bien pensés","Des options au départ des aéroports tunisiens et des conseils adaptés à votre itinéraire.")}${iconFeature("♡","Un suivi humain","Votre demande est traitée par notre équipe, sans réservation ni paiement automatique sur ce site.")}</div>
    </div></section>
    <section class="section section--sand"><div class="container">
      <div class="section-heading"><p class="eyebrow">ILS NOUS FONT CONFIANCE</p><h2>De belles histoires de voyage</h2></div>
      <div class="feature-grid"><blockquote class="feature"><p>« Équipe attentive et disponible, notre séjour à Istanbul s’est déroulé sans stress. »</p><strong>Amel B. · Tunis</strong></blockquote><blockquote class="feature"><p>« De bons conseils pour notre voyage en famille à Djerba, avec un suivi très chaleureux. »</p><strong>Karim M. · Sfax</strong></blockquote><blockquote class="feature"><p>« Accompagnement clair pour préparer notre Omra. Merci à toute l’équipe. »</p><strong>Fethi et Salma · Sousse</strong></blockquote></div>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-heading"><p class="eyebrow">NOS COMPAGNIES PARTENAIRES</p><h2>Un large choix de compagnies</h2></div>
      <div class="payment-list" aria-label="Compagnies aériennes"><span>Tunisair</span><span>Nouvelair</span><span>Air Arabia</span><span>Turkish Airlines</span><span>Transavia</span><span>Air France</span><span>Emirates</span><span>Qatar Airways</span><span>Saudia</span><span>EgyptAir</span><span>Pegasus</span></div>
    </div></section>
    <section class="section section--sand"><div class="container">
      <div class="section-heading"><p class="eyebrow">SIMPLE ET TRANSPARENT</p><h2 data-i18n="paymentInfo">${translate("paymentInfo")}</h2><p>Les modalités exactes vous sont confirmées par notre équipe avant toute réservation.</p></div>
      <div class="payment-list"><span>Espèces à l’agence</span><span>Virement bancaire</span><span>D17</span><span>Flouci</span><span>Carte bancaire à l’agence</span></div>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-heading"><p class="eyebrow">BESOIN D’UN REPÈRE ?</p><h2 data-i18n="faq">${translate("faq")}</h2></div>
      <div class="faq-list"><details><summary>Comment confirmer une réservation ?</summary><p>La recherche sur ce site est une simulation. Demandez un devis par WhatsApp ou contactez l’agence; notre équipe vérifiera les disponibilités et les conditions du tarif.</p></details><details><summary>Les prix affichés sont-ils garantis ?</summary><p>Non. Les prix de vols et de séjours sont indicatifs et peuvent changer selon les disponibilités. Le prix confirmé est celui communiqué par l’agence au moment du devis.</p></details><details><summary>Quelles formalités faut-il prévoir ?</summary><p>Les informations visa sont indicatives. Vérifiez les règles officielles liées à votre passeport, à votre transit et à vos dates avant le départ.</p></details></div>
    </div></section>`;
  const tabs = [...document.querySelectorAll(".search-tabs [role=tab]")];
  document.querySelector(".search-tabs").addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const active = tabs.indexOf(document.activeElement);
    const next = event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
        : (active + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].focus();
    tabs[next].click();
  });
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    tabs.forEach((item) => item.setAttribute("aria-selected", String(item === tab)));
    document.querySelector("#search-tab-content").setAttribute("aria-labelledby", tab.id);
    renderSearchPanel(tab.dataset.tab);
  }));
  renderSearchPanel("flights");
  renderPopularRoutes();
  const dealTrack = document.querySelector("#deal-track");
  document.querySelector(".carousel-control--previous").addEventListener("click", () => dealTrack.scrollBy({ left: -dealTrack.clientWidth * .8, behavior: "smooth" }));
  document.querySelector(".carousel-control--next").addEventListener("click", () => dealTrack.scrollBy({ left: dealTrack.clientWidth * .8, behavior: "smooth" }));
  initReveals();
}

async function renderPopularRoutes() {
  const outlet = document.querySelector("#popular-routes");
  if (!outlet) return;
  try {
    const routes = await getPopularRoutes();
    if (!outlet.isConnected) return;
    outlet.innerHTML = routes.map((route) => `<a class="route-item" href="flights.html?${new URLSearchParams({ from: route.from, to: route.to })}"><span>${esc(airportName(route.from))} → ${esc(airportName(route.to))}</span><strong>${translate("fromPrice")} ${formatPrice(route.price)}</strong><small>Prix indicatif · voir les vols</small></a>`).join("");
  } catch {
    if (outlet.isConnected) outlet.textContent = "Les itinéraires indicatifs ne sont pas disponibles pour le moment.";
  }
}

function renderSearchPanel(type) {
  const outlet = document.querySelector("#search-tab-content");
  if (!outlet) return;
  if (type !== "flights") {
    const destinationsUrl = type === "packages" ? "packages.html" : type === "pilgrimage" ? "omra-hajj.html" : "contact.html";
    const text = type === "hotels" ? translate("tabHotelsNote") : type === "pilgrimage" ? "Découvrez nos séjours accompagnés et demandez un programme personnalisé." : "Parcourez des séjours soigneusement sélectionnés au départ de Tunisie.";
    outlet.innerHTML = `<p>${text}</p><a class="button button--primary" href="${destinationsUrl}">${type === "hotels" ? translate("contactUs") : translate("allOffers")}</a>`;
    return;
  }
  outlet.innerHTML = `<form class="flight-form" id="home-flight-form" novalidate>
    <fieldset class="trip-type"><legend class="sr-only">Type de voyage</legend><label><input type="radio" name="tripType" value="roundtrip" checked> ${translate("roundTrip")}</label><label><input type="radio" name="tripType" value="oneway"> ${translate("oneWay")}</label></fieldset>
    <div class="form-field"><label for="flight-from">${translate("from")}</label><input id="flight-from" name="fromLabel" value="Tunis (TUN)" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="from-options" autocomplete="off" required><input type="hidden" name="from" value="TUN"><div class="suggestions" id="from-options" role="listbox" hidden></div></div>
    <div class="form-field"><label for="flight-to">${translate("to")}</label><input id="flight-to" name="toLabel" value="Istanbul (IST)" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="to-options" autocomplete="off" required><input type="hidden" name="to" value="IST"><button class="swap-button" type="button" aria-label="Inverser le départ et la destination">⇄</button><div class="suggestions" id="to-options" role="listbox" hidden></div></div>
    <div class="form-field"><label for="flight-date">${translate("departure")}</label><input id="flight-date" name="departureDate" type="date" min="${localDate(1)}" value="${localDate(14)}" required></div>
    <div class="form-field return-field"><label for="return-date">${translate("return")}</label><input id="return-date" name="returnDate" type="date" min="${localDate(1)}" value="${localDate(21)}"></div>
    <div class="form-field"><label for="adult-count">${translate("adults")}</label><select id="adult-count" name="adults"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option><option>9</option></select></div>
    <div class="form-field"><label for="child-count">${translate("children")}</label><select id="child-count" name="children"><option selected>0</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></div>
    <div class="form-field"><label for="infant-count">${translate("infants")}</label><select id="infant-count" name="infants"><option selected>0</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></div>
    <div class="form-field"><label for="cabin">${translate("cabin")}</label><select id="cabin" name="cabin"><option value="economy">${translate("economy")}</option><option value="business">Business</option></select></div>
    <button class="button button--accent" type="submit">${translate("search")} <span aria-hidden="true">→</span></button>
    <p class="form-message" aria-live="polite"></p>
  </form>`;
  const form = outlet.querySelector("form");
  setupAirportAutocomplete(form);
  form.querySelector(".swap-button").addEventListener("click", () => {
    const from = form.querySelector("#flight-from");
    const to = form.querySelector("#flight-to");
    const fromCode = form.querySelector('[name="from"]');
    const toCode = form.querySelector('[name="to"]');
    [from.value, to.value] = [to.value, from.value];
    [fromCode.value, toCode.value] = [toCode.value, fromCode.value];
    from.focus();
  });
  const departure = form.querySelector("#flight-date");
  const returnDate = form.querySelector("#return-date");
  returnDate.required = true;
  departure.addEventListener("change", () => { returnDate.min = departure.value; });
  form.querySelectorAll('[name="tripType"]').forEach((radio) => radio.addEventListener("change", () => {
    const returnInput = form.querySelector("#return-date");
    const isRoundTrip = radio.value === "roundtrip" && radio.checked;
    returnInput.required = isRoundTrip;
    returnInput.closest(".form-field").hidden = !isRoundTrip;
  }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const from = String(data.get("from"));
    const to = String(data.get("to"));
    const depart = String(data.get("departureDate"));
    const back = String(data.get("returnDate"));
    const message = form.querySelector(".form-message");
    if (!form.reportValidity()) return;
    if (!from || !to || from === to || !depart || (data.get("tripType") === "roundtrip" && back < depart) ||
    Number(data.get("infants")) > Number(data.get("adults"))) {
    if (Number(data.get("infants")) > Number(data.get("adults"))) {
      message.textContent = "Le nombre de bébés ne peut pas dépasser celui des adultes.";
      return;
    }
      message.textContent = from === to ? "Choisissez deux aéroports différents." : "Vérifiez les dates de votre voyage.";
      return;
    }
    const params = new URLSearchParams({
      from, to, departureDate: depart, returnDate: back,
      tripType: String(data.get("tripType")), adults: String(data.get("adults")),
      children: String(data.get("children")), infants: String(data.get("infants")),
      cabin: String(data.get("cabin"))
    });
    localStorage.setItem("safar-last-search", params.toString());
    window.location.href = `flights.html?${params}`;
  });
}

async function setupAirportAutocomplete(form) {
  const airports = getAirportOptions();
  ["from", "to"].forEach((field) => {
    const input = form.querySelector(`#flight-${field}`);
    const hidden = form.querySelector(`[name="${field}"]`);
    const list = form.querySelector(`#${field}-options`);
    let activeIndex = -1;
    const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); activeIndex = -1; };
    const updateActive = (options) => options.forEach((button, index) => {
      button.setAttribute("aria-selected", String(index === activeIndex));
    });
    const selectOption = (airport) => {
      input.value = `${airport.city} (${airport.code})`;
      hidden.value = airport.code;
      close();
    };
    input.addEventListener("input", () => {
      hidden.value = "";
      const query = input.value.trim().toLocaleLowerCase();
      const choices = airports.filter((airport) => `${airport.city} ${airport.name} ${airport.code} ${airport.country}`.toLocaleLowerCase().includes(query)).slice(0, 7);
      list.replaceChildren(...choices.map((airport, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.id = `${field}-option-${index}`;
        button.setAttribute("role", "option");
        button.setAttribute("aria-selected", "false");
        button.textContent = `${airport.city} · ${airport.name} (${airport.code}) — ${airport.country}`;
        button.addEventListener("click", () => selectOption(airport));
        return button;
      }));
      list.hidden = choices.length === 0;
      input.setAttribute("aria-expanded", String(choices.length > 0));
      input.removeAttribute("aria-activedescendant");
      activeIndex = -1;
    });
    input.addEventListener("keydown", (event) => {
      const options = [...list.querySelectorAll("button")];
      if (event.key === "Escape") close();
      if (!options.length) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        activeIndex = (activeIndex + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
        updateActive(options);
        input.setAttribute("aria-activedescendant", options[activeIndex].id);
      }
      if (event.key === "Enter" && activeIndex >= 0) {
        event.preventDefault();
        options[activeIndex].click();
      }
    });
    input.addEventListener("blur", () => window.setTimeout(close, 120));
  });
}

async function renderFlights() {
  const params = new URLSearchParams(location.search);
  const criteria = {
    from: params.get("from") || "TUN", to: params.get("to") || "IST",
    departureDate: params.get("departureDate") || "", returnDate: params.get("returnDate") || ""
  };
  if (params.get("from") && params.get("to")) {
    localStorage.setItem("safar-last-search", params.toString());
  }
  main().innerHTML = `${pageHero(`${translate("results")}`, "Comparez les options simulées et contactez-nous pour confirmer les disponibilités.")}<section class="section"><div class="container">
    <div class="search-summary card content-panel"><strong>${esc(airportName(criteria.from))} → ${esc(airportName(criteria.to))}</strong><span>${criteria.departureDate ? esc(criteria.departureDate) : "Dates flexibles"}${criteria.returnDate ? ` · retour ${esc(criteria.returnDate)}` : ""}</span><a class="button button--outline button--small" href="index.html">Modifier la recherche</a></div>
    <div class="flexible-dates" id="flexible-dates"></div>
    <div class="results-toolbar"><h2>${translate("results")}</h2><label>${translate("sort")} <select id="flight-sort"><option value="price">${translate("cheapest")}</option><option value="duration">${translate("fastest")}</option><option value="departure">${translate("earliest")}</option><option value="best">Recommandé</option></select></label><button class="button button--outline button--small mobile-filter-toggle" type="button" aria-expanded="false">☷ ${translate("filters")}</button></div>
    <div class="results-layout"><aside class="filters card" id="flight-filters"><h3>${translate("filters")}</h3>
      <label for="price-filter">Prix maximum <output id="price-output">5 000 TND</output></label><input id="price-filter" type="range" min="400" max="5000" step="100" value="5000">
      <fieldset><legend>Nombre d’escales</legend><label><input type="checkbox" name="stops" value="0" checked> Direct</label><label><input type="checkbox" name="stops" value="1" checked> 1 escale ou plus</label></fieldset>
      <fieldset><legend>Compagnies</legend><div id="airline-filters"></div></fieldset>
      <label for="time-filter">Départ <select id="time-filter"><option value="all">Toute heure</option><option value="morning">Matin (05–12)</option><option value="afternoon">Après-midi (12–18)</option><option value="evening">Soir (18–23)</option></select></label>
      <label for="duration-filter">Durée maximum <select id="duration-filter"><option value="all">Toutes</option><option value="240">4 heures</option><option value="360">6 heures</option><option value="600">10 heures</option></select></label>
    </aside><div><div class="flight-list" id="flight-results" aria-live="polite"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div><p class="form-message" id="flight-error" role="status"></p></div></div>
  </div></section>`;
  const list = document.querySelector("#flight-results");
  let allResults = [];
  try {
    allResults = await searchFlights(criteria);
    renderFlexibleDates(criteria);
    const airlines = [...new Set(allResults.map((flight) => flight.airline))].sort();
    document.querySelector("#airline-filters").innerHTML = airlines.map((airline) => `<label><input type="checkbox" name="airline" value="${esc(airline)}" checked> ${esc(airline)}</label>`).join("");
    const update = () => {
      let items = allResults.filter((flight) => Number(flight.price) <= Number(document.querySelector("#price-filter").value));
      const allowedStops = [...document.querySelectorAll('[name="stops"]:checked')].map((element) => Number(element.value));
      items = items.filter((flight) => allowedStops.includes(flight.stops));
      const allowedAirlines = [...document.querySelectorAll('[name="airline"]:checked')].map((element) => element.value);
      items = items.filter((flight) => allowedAirlines.includes(flight.airline));
      const time = document.querySelector("#time-filter").value;
      if (time !== "all") items = items.filter((flight) => {
        const hour = Number(flight.departureTime.slice(0, 2));
        return time === "morning" ? hour >= 5 && hour < 12 : time === "afternoon" ? hour >= 12 && hour < 18 : hour >= 18;
      });
      const duration = document.querySelector("#duration-filter").value;
      if (duration !== "all") items = items.filter((flight) => flight.duration <= Number(duration));
      const sort = document.querySelector("#flight-sort").value;
      items.sort((a, b) => sort === "duration" ? a.duration - b.duration : sort === "departure" ? a.departureTime.localeCompare(b.departureTime) : sort === "best" ? (a.price + a.duration) - (b.price + b.duration) : a.price - b.price);
      list.innerHTML = items.length ? items.map(flightCard).join("") : `<div class="empty-state"><h3>${translate("noResults")}</h3><p>Essayez d’élargir vos filtres ou de choisir une autre date.</p><a class="button button--outline" href="index.html">Modifier les critères</a></div>`;
      list.querySelectorAll("[data-flight-id]").forEach((button) => button.addEventListener("click", () => openBooking(button.dataset.flightId)));
    };
    ["#price-filter", "#flight-sort", "#time-filter", "#duration-filter"].forEach((selector) => document.querySelector(selector).addEventListener("input", () => {
      if (selector === "#price-filter") document.querySelector("#price-output").textContent = `${document.querySelector(selector).value} TND`;
      update();
    }));
    document.querySelectorAll('#flight-filters input[type="checkbox"]').forEach((element) => element.addEventListener("change", update));
    update();
  } catch {
    document.querySelector("#flight-error").textContent = "Les vols simulés ne sont pas disponibles pour le moment. Rechargez la page pour réessayer.";
    list.innerHTML = `<div class="empty-state"><h3>Un problème est survenu</h3><p>Votre recherche est conservée. Veuillez réessayer.</p><button class="button button--outline" id="retry-flights">Réessayer</button></div>`;
    document.querySelector("#retry-flights").addEventListener("click", renderFlights);
  }
  document.querySelector(".mobile-filter-toggle").addEventListener("click", (event) => {
    const open = event.currentTarget.getAttribute("aria-expanded") === "true";
    event.currentTarget.setAttribute("aria-expanded", String(!open));
    document.querySelector("#flight-filters").classList.toggle("filters--open", !open);
  });
}

function airportName(code) {
  const airport = getAirportByCode(code);
  return airport ? `${airport.city} (${airport.code})` : code;
}

function flightCard(flight) {
  const time = (iso) => new Date(iso).toLocaleDateString(currentLanguage, { day: "numeric", month: "short" });
  const duration = `${Math.floor(flight.duration / 60)} h ${String(flight.duration % 60).padStart(2, "0")}`;
  const airlineMark = flight.airline.split(" ").map((word) => word[0]).join("").slice(0, 3);
  return `<article class="flight-card card">
    <div><div class="flight-card__airline"><span class="airline-mark" aria-hidden="true"><svg viewBox="0 0 42 42" role="img"><circle cx="21" cy="21" r="20" fill="#e4f0ef"/><text x="21" y="24" text-anchor="middle" fill="#124e59" font-size="10" font-family="sans-serif" font-weight="700">${esc(airlineMark)}</text></svg></span><span>${esc(flight.airline)}<small class="flight-meta"> · ${esc(flight.aircraft)}</small></span></div><p class="flight-meta">${esc(time(flight.departure))} · ${esc(flight.fareClass)}</p></div>
    <div class="flight-card__times"><div><strong>${esc(flight.departureTime)}</strong><span>${esc(flight.from)}</span></div><div><span>${duration}</span><hr><span>${flight.stops ? `${flight.stops} escale` : "Direct"}</span></div><div><strong>${esc(flight.arrivalTime)}</strong><span>${esc(flight.to)}</span></div></div>
    <div><span class="flight-meta">${esc(flight.baggage)}</span><br><span class="badge">${flight.seats} places restantes</span></div>
    <div class="flight-card__price"><strong data-price-tnd="${flight.price}">${formatPrice(flight.price)}</strong><span class="flight-meta">par personne</span><button class="button button--primary button--small" data-flight-id="${esc(flight.id)}">${translate("select")}</button><a class="quote-link" href="https://wa.me/${esc(config.whatsapp)}?text=${encodeURIComponent(`Bonjour, je souhaite un devis pour le vol ${flight.from}–${flight.to} ${flight.departure.slice(0, 10)} ${flight.airline}.`)}" target="_blank" rel="noopener noreferrer">${translate("quote")} WhatsApp</a></div>
  </article>`;
}

async function renderFlexibleDates(criteria) {
  const container = document.querySelector("#flexible-dates");
  if (!container || !criteria.departureDate) return;
  const date = new Date(`${criteria.departureDate}T12:00:00`);
  const dateValues = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date);
    day.setDate(date.getDate() + index - 3);
    const value = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    return { day, value, index };
  });
  const today = localDate(0);
  try {
    const offers = await Promise.all(dateValues.map(({ value }) => value < today
      ? Promise.resolve([])
      : searchFlights({ from: criteria.from, to: criteria.to, departureDate: value })));
    if (!container.isConnected) return;
    const chips = dateValues.map(({ day, value, index }, offerIndex) => {
      const cheapest = offers[offerIndex].reduce((price, flight) => Math.min(price, flight.price), Infinity);
      const price = Number.isFinite(cheapest)
        ? `<small data-price-tnd="${cheapest}">${formatPrice(cheapest)}</small>`
        : "<small>—</small>";
      const content = `<span>${day.toLocaleDateString(currentLanguage, { weekday: "short", day: "numeric", month: "short" })}</span>${price}`;
      return value < today
        ? `<span class="date-chip date-chip--disabled" aria-disabled="true">${content}</span>`
        : `<a class="date-chip ${index === 3 ? "date-chip--active" : ""}" href="flights.html?${new URLSearchParams({ ...criteria, departureDate: value })}">${content}</a>`;
    });
    container.innerHTML = `<h3>Dates flexibles · ±3 jours · tarif indicatif</h3><div>${chips.join("")}</div>`;
  } catch {
    if (container.isConnected) container.textContent = "Les prix des dates voisines ne sont pas disponibles pour le moment.";
  }
}

async function openBooking(id) {
  const flight = await getFlightById(id);
  if (!flight) return;
  const search = new URLSearchParams(localStorage.getItem("safar-last-search") || "");
  const returnDate = search.get("returnDate");
  const modal = document.createElement("dialog");
  modal.className = "booking-dialog";
  modal.setAttribute("aria-labelledby", "booking-title");
  modal.innerHTML = `<div class="dialog-inner"><button class="dialog-close no-print" type="button" aria-label="Fermer">×</button><div class="booking-summary"><p class="eyebrow">DEMANDE DE RÉSERVATION</p><h2 id="booking-title">${esc(flight.from)} → ${esc(flight.to)}</h2><p>${esc(flight.airline)} · ${esc(flight.departure.slice(0, 10))} · ${esc(flight.departureTime)}${returnDate ? ` · retour demandé le ${esc(returnDate)}` : ""}</p><p>${translate("fromPrice")} <strong data-price-tnd="${flight.price}">${formatPrice(flight.price)}</strong> / personne · ${esc(flight.fareClass)}</p></div>
    <form id="booking-form" class="contact-form">
      <div class="form-field"><label for="booking-name">${translate("name")}</label><input id="booking-name" name="name" autocomplete="name" required minlength="2"></div>
      <div class="booking-fields"><div class="form-field"><label for="booking-dob">${translate("birthDate")}</label><input id="booking-dob" name="birthDate" type="date" required max="${localDate(0)}"></div><div class="form-field"><label for="booking-nationality">${translate("nationality")}</label><input id="booking-nationality" name="nationality" required value="Tunisienne"></div></div>
      <div class="booking-fields"><div class="form-field"><label for="booking-phone">${translate("phone")}</label><input id="booking-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" pattern="\\+216 ?[0-9]{2} ?[0-9]{3} ?[0-9]{3}" placeholder="+216 XX XXX XXX" required></div><div class="form-field"><label for="booking-email">${translate("email")}</label><input id="booking-email" name="email" type="email" autocomplete="email" required></div></div>
      <p class="form-note">Votre demande ne constitue pas une réservation ferme ni un paiement.</p><p id="booking-message" class="form-message" aria-live="polite"></p>
      <button class="button button--accent" type="submit">${translate("bookRequest")}</button>
      <div class="booking-confirmation" id="booking-confirmation" hidden></div>
    </form></div>`;
  document.body.append(modal);
  modal.showModal();
  const close = () => { modal.close(); modal.remove(); };
  modal.querySelector(".dialog-close").addEventListener("click", close);
  modal.addEventListener("click", (event) => { if (event.target === modal) close(); });
  modal.addEventListener("close", () => modal.remove(), { once: true });
  modal.querySelector("#booking-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const details = Object.fromEntries(new FormData(form));
    const request = {
      ...details,
      flightId: flight.id,
      route: `${flight.from}–${flight.to}`,
      airline: flight.airline,
      date: flight.departure.slice(0, 10),
      returnDate: search.get("returnDate") || "",
      travellers: Number(search.get("adults") || 1) + Number(search.get("children") || 0) + Number(search.get("infants") || 0),
      price: flight.price,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem("safar-last-request", JSON.stringify(request));
    const returnInfo = search.get("returnDate") ? ` Retour prévu le ${search.get("returnDate")}.` : "";
    const message = `Bonjour ${config.name}, je souhaite demander une réservation : ${flight.from} → ${flight.to}, ${flight.departure.slice(0, 10)} ${flight.departureTime}, ${flight.airline}.${returnInfo} ${request.travellers} voyageur(s). Passager : ${details.name}, né(e) le ${details.birthDate}, nationalité ${details.nationality}. Téléphone : ${details.phone}, e-mail : ${details.email}. Tarif indicatif : ${flight.price} TND par personne.`;
    const confirmation = form.querySelector("#booking-confirmation");
    confirmation.hidden = false;
    confirmation.innerHTML = `<div class="notice"><strong>Demande prête à être envoyée.</strong><p>Vérifiez les disponibilités et le tarif définitif avec notre équipe.</p><div class="booking-actions"><a class="button button--primary" href="https://wa.me/${esc(config.whatsapp)}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">${translate("sendWhatsApp")}</a><a class="button button--outline" href="mailto:${esc(config.email)}?subject=${encodeURIComponent("Demande de réservation " + flight.id)}&body=${encodeURIComponent(message)}">E-mail</a><button type="button" class="button button--outline" id="download-request">Télécharger le récapitulatif</button><button type="button" class="button button--outline" id="print-request">${translate("print")}</button></div></div>`;
    form.querySelector('button[type="submit"]').hidden = true;
    form.querySelector("#download-request").addEventListener("click", () => downloadRequest(request));
    form.querySelector("#print-request").addEventListener("click", () => window.print());
  });
}

function downloadRequest(request) {
  const text = `DEMANDE DE VOYAGE — ${config.name}\n\nPassager : ${request.name}\nDate de naissance : ${request.birthDate}\nNationalité : ${request.nationality}\nTéléphone : ${request.phone}\nE-mail : ${request.email}\nVoyageurs : ${request.travellers}\nVol : ${request.route} · ${request.airline}\nDate : ${request.date}\nDate de retour : ${request.returnDate || "Non précisée"}\nTarif indicatif : ${request.price} TND\n\nCeci est une demande de devis, pas une réservation confirmée.`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  link.download = `demande-safar-${request.flightId}.txt`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function renderPackages() {
  const selected = new URLSearchParams(location.search).get("id");
  if (selected) {
    renderPackageDetail(selected);
    addStructuredData("package-offer", {
      "@context": "https://schema.org",
      "@type": "Offer",
      name: packages.find((item) => item.id === selected)?.title || `Séjour ${config.name}`,
      priceCurrency: "TND",
      price: packages.find((item) => item.id === selected)?.price,
      url: location.href,
      description: "Tarif indicatif à confirmer auprès de Safar Tunisie."
    });
    return;
  }
  main().innerHTML = `${pageHero("Séjours & voyages organisés", "Des escapades balnéaires, des circuits culturels et des découvertes au départ de Tunisie.")}<section class="section"><div class="container">
    <div class="package-filters card content-panel"><label>Destination <select id="package-destination"><option value="">Toutes</option>${[...new Set(packages.map((item) => item.country))].map((value) => `<option>${esc(value)}</option>`).join("")}</select></label><label>Budget maximum <select id="package-budget"><option value="10000">Tous les budgets</option><option value="1000">1 000 TND</option><option value="2000">2 000 TND</option><option value="3000">3 000 TND</option></select></label><label>Durée <select id="package-duration"><option value="">Toutes</option><option value="3">Jusqu’à 3 jours</option><option value="5">Jusqu’à 5 jours</option><option value="7">Jusqu’à 7 jours</option></select></label><label>Mois de départ <select id="package-month"><option value="">Tous les mois</option>${[...new Set(packages.map((item) => item.month))].map((value) => `<option>${esc(value)}</option>`).join("")}</select></label><label>Type <select id="package-type"><option value="">Tous</option>${[...new Set(packages.map((item) => item.type))].map((value) => `<option>${esc(value)}</option>`).join("")}</select></label></div>
    <p id="package-count" aria-live="polite"></p><div class="package-grid" id="packages-list"></div>
  </div></section>`;
  const update = () => {
    const country = document.querySelector("#package-destination").value;
    const budget = Number(document.querySelector("#package-budget").value);
    const duration = Number(document.querySelector("#package-duration").value || 100);
    const type = document.querySelector("#package-type").value;
    const month = document.querySelector("#package-month").value;
    const result = packages.filter((item) => (!country || item.country === country) && item.price <= budget && item.duration <= duration && (!type || item.type === type) && (!month || item.month === month));
    document.querySelector("#packages-list").innerHTML = result.length ? result.map(packageCard).join("") : `<div class="empty-state"><h3>Aucun séjour trouvé</h3><p>Modifiez les filtres pour découvrir d’autres voyages.</p></div>`;
    document.querySelector("#package-count").textContent = `${result.length} séjour${result.length === 1 ? "" : "s"} proposé${result.length === 1 ? "" : "s"}`;
  };
  document.querySelectorAll(".package-filters select").forEach((select) => select.addEventListener("change", update));
  update();
}

function renderPackageDetail(id) {
  const item = packages.find((entry) => entry.id === id);
  if (!item) return renderNotFound();
  main().innerHTML = `${pageHero(item.title, `${item.destination}, ${item.country} · ${item.duration} jours · ${translate("fromPrice")} ${formatPrice(item.price)} par personne`)}<section class="section"><div class="container content-layout">
    <div><div class="detail-gallery"><img class="detail-cover" src="${esc(safeImage(item.image))}" alt="${esc(item.imageAlt)}" width="1100" height="620"><img src="${esc(imageVariant(item.image, 640, "entropy"))}" alt="${esc(item.destination)} — autre vue du séjour" width="640" height="360" loading="lazy"><img src="${esc(imageVariant(item.image, 640, "faces"))}" alt="${esc(item.country)} — ambiance du voyage" width="640" height="360" loading="lazy"></div><h2>Votre programme</h2><div class="itinerary">${item.itinerary.map((stop) => `<article><span class="eyebrow">${esc(stop.day)}</span><h3>${esc(stop.title)}</h3><p>${esc(stop.text)}</p></article>`).join("")}</div></div>
    <aside class="content-panel"><span class="badge">${esc(item.type)} · ${item.duration} jours</span><h2>${formatPrice(item.price)} <small>/ personne</small></h2><h3>Dates de départ proposées</h3><div class="table-wrap"><table><thead><tr><th scope="col">Départ</th><th scope="col">Prix indicatif / personne</th></tr></thead><tbody>${item.dates.map((date) => `<tr><td>${esc(date)}</td><td>${formatPrice(item.price)}</td></tr>`).join("")}</tbody></table></div><h3>Le prix comprend</h3><ul>${item.included.map((text) => `<li>${esc(text)}</li>`).join("")}</ul><h3>Non compris</h3><ul>${item.excluded.map((text) => `<li>${esc(text)}</li>`).join("")}</ul><a class="button button--accent" href="https://wa.me/${esc(config.whatsapp)}?text=${encodeURIComponent(`Bonjour, je souhaite un devis pour ${item.title}.`)}" target="_blank" rel="noopener noreferrer">${translate("quote")}</a></aside>
  </div></section>`;
}

function renderOmra() {
  const offers = packages.filter((item) => item.type === "Omra");
  const hajj = packages.filter((item) => item.type === "Hajj");
  main().innerHTML = `${pageHero("Omra & Hajj", "Un accompagnement attentif pour préparer votre départ et vivre votre séjour sereinement.")}<section class="section"><div class="container">
    <div class="notice"><strong>Formalités importantes.</strong> Les visas, autorisations, vaccins et conditions de voyage évoluent. Vérifiez les exigences officielles pour vos dates avec notre équipe et les autorités compétentes.</div>
    <div class="pilgrimage-details content-layout section"><div><h2>Des départs accompagnés</h2><p>Nos propositions sont conçues pour vous aider à comparer la durée, le confort hôtelier et la proximité des lieux saints. Les hôtels et tarifs sont confirmés selon disponibilité lors du devis.</p><div class="check-list"><h3>À préparer avant le départ</h3><ul><li>Passeport valide selon les exigences officielles</li><li>Formalités de visa et documents de voyage vérifiés</li><li>Informations de santé et vaccins à jour</li><li>Coordonnées d’urgence et documents personnels</li><li>Confirmation écrite de l’itinéraire et des prestations</li></ul></div></div><aside class="content-panel"><h3>Nos conseillers vous renseignent</h3><p>Indiquez le mois souhaité, le nombre de voyageurs et vos préférences d’hébergement.</p><a class="button button--primary" href="contact.html">Demander un conseil</a></aside></div>
    <h2>Programmes Omra disponibles</h2><div class="package-grid">${offers.map(packageCard).join("")}</div>
    <section class="section"><h2>Hajj</h2><p>Les inscriptions et prestations Hajj dépendent des quotas et des procédures officielles en vigueur. Contactez l’agence pour obtenir les informations correspondant à votre situation.</p><div class="package-grid">${hajj.map(packageCard).join("")}</div></section>
    <div class="feature-grid section"><article class="feature"><span class="badge">12 jours</span><h3>Confort Essentiel</h3><p>Hébergement sélectionné, transferts prévus au programme et assistance.</p><strong>Hôtel à environ 700 m du Haram*</strong></article><article class="feature"><span class="badge">15 jours</span><h3>Séjour accompagné</h3><p>Un programme avec accompagnement et temps dédié à Médine.</p><strong>Hôtel à environ 450 m du Haram*</strong></article><article class="feature"><span class="badge">Selon dates</span><h3>Ramadan</h3><p>Places limitées et conditions spécifiques selon période et disponibilité.</p><strong>Proximité variable selon le programme*</strong></article></div>
    <p class="form-note">* Distances et durées données à titre indicatif; elles varient selon l’hôtel et le programme confirmé.</p>
    <form id="omra-form" class="contact-form content-panel"><h2>Demander un programme</h2><div class="form-field"><label for="omra-program">Programme souhaité</label><select id="omra-program" name="program"><option>Omra</option><option>Hajj</option></select></div><div class="booking-fields"><div class="form-field"><label for="omra-month">Mois souhaité</label><input id="omra-month" name="month" type="month" required></div><div class="form-field"><label for="omra-travellers">Nombre de voyageurs</label><input id="omra-travellers" name="travellers" type="number" min="1" max="20" value="2" required></div></div><div class="form-field"><label for="omra-contact">Téléphone ou e-mail</label><input id="omra-contact" name="contact" required></div><button class="button button--accent" type="submit">Envoyer la demande sur WhatsApp</button><p class="form-message" aria-live="polite"></p></form>
  </div></section>`;
  document.querySelector("#omra-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = `Bonjour, je souhaite des informations ${data.get("program")} pour ${data.get("month")} pour ${data.get("travellers")} voyageurs. Contact : ${data.get("contact")}.`;
    window.open(`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}

function renderDestinations() {
  const selected = new URLSearchParams(location.search).get("id");
  if (selected) return renderDestinationDetail(selected);
  main().innerHTML = `${pageHero("Nos destinations", "Des idées de voyage proches ou lointaines, et des informations pour préparer votre départ.")}<section class="section"><div class="container"><div class="destination-grid">${destinations.map(destinationCard).join("")}</div><p class="notice section">Les indications de visa et de météo sont générales et doivent être vérifiées selon votre nationalité et vos dates.</p></div></section>`;
}

function renderDestinationDetail(id) {
  const place = destinations.find((destination) => destination.id === id);
  if (!place) return renderNotFound();
  main().innerHTML = `${pageHero(place.name, `${place.city} · ${place.country}`)}<section class="section"><div class="container content-layout">
    <div><img class="detail-cover" src="${esc(safeImage(place.image))}" alt="Paysage de ${esc(place.city)}" width="1100" height="620"><h2>À ne pas manquer</h2><ul>${place.activities.map((activity) => `<li>${esc(activity)}</li>`).join("")}</ul><h2>Quand partir ?</h2><p>${esc(place.bestTime)}. ${esc(place.weather)}</p><h2>Vols depuis la Tunisie</h2><p>Exemples de liaisons au départ de ${esc(place.from)} vers ${esc(place.to)}. Horaires, prix et disponibilités simulés; demandez confirmation à l’agence.</p><div id="sample-flight-options" aria-live="polite"><div class="skeleton"></div></div><a class="button button--primary" href="flights.html?${new URLSearchParams({ from: place.from, to: place.to })}">Voir les vols indicatifs</a></div>
    <aside class="content-panel"><h2>Formalités d’entrée</h2><p>${esc(place.visa)}</p><p class="notice">${translate("indicative")}</p><a class="button button--outline" href="contact.html">Demander conseil</a></aside>
  </div></section>`;
  loadSampleFlights(place);
}

async function loadSampleFlights(place) {
  const outlet = document.querySelector("#sample-flight-options");
  if (!outlet) return;
  try {
    const options = await searchFlights({ from: place.from, to: place.to });
    if (!outlet.isConnected) return;
    const cheapest = options.sort((a, b) => a.price - b.price).slice(0, 3);
    outlet.innerHTML = cheapest.length
      ? `<ul class="sample-flight-list">${cheapest.map((flight) => `<li><strong>${esc(flight.airline)}</strong> · ${esc(flight.departure.slice(0, 10))} · ${formatPrice(flight.price)} / personne</li>`).join("")}</ul>`
      : `<p>Aucune liaison indicative n’est disponible pour l’instant.</p>`;
  } catch {
    if (outlet.isConnected) outlet.textContent = "Les exemples de vols sont momentanément indisponibles.";
  }
}

function renderAbout() {
  main().innerHTML = `${pageHero("Le voyage commence par une rencontre", `${config.name}, votre agence de voyage à Tunis, imagine des séjours adaptés à vos envies et à votre rythme.`)}<section class="section"><div class="container content-layout"><div><h2>Une équipe tunisienne, ouverte sur le monde</h2><p>Nous accompagnons les voyageurs de Tunisie, les familles de la diaspora et les visiteurs qui souhaitent découvrir notre pays. Notre métier : écouter vos attentes, vous orienter vers des options adaptées et rester disponibles à chaque étape.</p><p>Vol, séjour balnéaire, circuit culturel ou Omra : chaque demande mérite des informations claires, des conditions expliquées et un suivi humain.</p><h2>Notre façon de travailler</h2><ul><li>Des tarifs et disponibilités confirmés avant toute réservation.</li><li>Des conseils pratiques selon la destination et le profil du voyageur.</li><li>Une assistance joignable par téléphone, e-mail et messagerie.</li><li>Des informations de visa toujours présentées comme indicatives.</li></ul><a class="button button--primary" href="contact.html">Rencontrer l’équipe</a></div><aside class="content-panel"><p class="eyebrow">${esc(config.name)}</p><h2>Voyages sincères, conseils utiles.</h2><p>12 avenue Habib Bourguiba<br>Tunis 1000, Tunisie</p><p>${esc(config.hours)}</p><a href="${esc(config.mapUrl)}" target="_blank" rel="noopener noreferrer">Ouvrir l’itinéraire dans Google Maps</a></aside></div></section>`;
}

function renderContact() {
  main().innerHTML = `${pageHero("Parlons de votre prochain voyage", "Notre équipe est à votre écoute pour une question, un devis ou un conseil avant le départ.")}<section class="section"><div class="container contact-grid">
    <div><form id="contact-form" class="contact-form content-panel"><h2>Écrivez-nous</h2><div class="form-field"><label for="contact-name">Nom</label><input id="contact-name" name="name" autocomplete="name" required minlength="2"></div><div class="form-field"><label for="contact-email">E-mail</label><input id="contact-email" name="email" type="email" autocomplete="email" required></div><div class="form-field"><label for="contact-subject">Votre demande</label><select id="contact-subject" name="subject"><option>Vol</option><option>Séjour</option><option>Omra & Hajj</option><option>Autre demande</option></select></div><div class="form-field"><label for="contact-message">Message</label><textarea id="contact-message" name="message" rows="5" required minlength="10"></textarea></div><button class="button button--accent" type="submit">Préparer l’e-mail</button><p class="form-note">Le formulaire prépare un e-mail dans votre application de messagerie. Aucune donnée n’est transmise à ce site.</p><p class="form-message" aria-live="polite"></p></form></div>
    <div><div class="content-panel"><h2>${esc(config.name)}</h2><p>${esc(config.address)}</p><p><a href="tel:${esc(config.phone.replaceAll(" ", ""))}">${esc(config.phone)}</a><br><a href="mailto:${esc(config.email)}">${esc(config.email)}</a></p><p>${esc(config.hours)}</p><div class="contact-actions"><a class="button button--primary" href="https://wa.me/${esc(config.whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp</a><a class="button button--outline" href="https://m.me/${esc(config.messenger)}" target="_blank" rel="noopener noreferrer">Messenger</a><a href="${esc(config.mapUrl)}" target="_blank" rel="noopener noreferrer">Ouvrir dans Google Maps</a></div></div><iframe class="map-frame" title="Carte de l’agence ${esc(config.name)} à Tunis" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(config.address)}&output=embed"></iframe></div>
  </div></section>`;
  document.querySelector("#contact-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    location.href = `mailto:${config.email}?subject=${encodeURIComponent(`${data.subject} — ${data.name}`)}&body=${encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`)}`;
  });
}

function renderLegal() {
  const path = location.pathname.toLowerCase();
  const legal = path.includes("mentions") ? {
    title: "Mentions légales", heading: "Éditeur du site",
    body: `<p>Ce site de démonstration est édité sous le nom commercial ${esc(config.name)}. Adresse : ${esc(config.address)}. Contact : <a href="mailto:${esc(config.email)}">${esc(config.email)}</a>, ${esc(config.phone)}.</p><h2>Hébergement</h2><p>Le site est destiné à être publié sur un hébergement statique choisi par l’éditeur. Les coordonnées de l’hébergeur seront ajoutées lors de la mise en ligne.</p><h2>Informations commerciales</h2><p>Les vols, tarifs, disponibilités et informations de formalités présentés sont simulés ou indicatifs. Ils ne constituent pas une offre ferme ni une réservation.</p>`
  } : path.includes("cgv") ? {
    title: "Conditions générales de vente", heading: "Conditions de demande et de réservation",
    body: `<p>Les résultats affichés sur ce site sont des exemples à titre informatif. Une demande envoyée par formulaire, WhatsApp ou e-mail n’est pas une réservation confirmée.</p><h2>Confirmation des prestations</h2><p>Les dates, disponibilités, tarifs, bagages, conditions de modification et d’annulation doivent être confirmés par écrit par l’agence avant tout paiement.</p><h2>Paiement</h2><p>Les moyens de paiement acceptés et les échéances sont communiqués par l’agence lors du devis. Aucune transaction de paiement n’est réalisée sur ce site.</p><h2>Formalités</h2><p>Le voyageur est responsable de vérifier les exigences officielles de passeport, visa, santé et transit correspondant à sa situation et à ses dates de voyage.</p>`
  } : {
    title: "Politique de confidentialité", heading: "Données enregistrées dans votre navigateur",
    body: `<p>Ce site de démonstration n’utilise pas de serveur pour traiter les demandes. La langue, la devise, la dernière recherche, la demande de voyage et l’adresse d’inscription à la newsletter peuvent être enregistrées dans le stockage local de votre navigateur.</p><h2>Contrôle de vos données</h2><p>Vous pouvez supprimer ces données en effaçant le stockage local et les données de navigation du site. Les liens WhatsApp, Messenger, Google Maps et e-mail ouvrent des services tiers soumis à leurs propres politiques.</p><h2>Demandes de réservation</h2><p>Vérifiez les informations du message avant de l’envoyer. Ne partagez pas de copie de passeport ou de données de paiement via un canal non sécurisé.</p>`
  };
  main().innerHTML = `${pageHero(legal.title, "Informations pratiques sur ce site et les demandes adressées à l’agence.")}<section class="section"><article class="container content-panel legal-content"><h2>${legal.heading}</h2>${legal.body}<p class="form-note">Dernière mise à jour : novembre 2026.</p></article></section>`;
}

function renderNotFound() {
  main().innerHTML = `${pageHero("Cette page n’est pas disponible", "Le lien a peut-être changé. Retrouvez nos voyages ou contactez notre équipe.")}<section class="section"><div class="container empty-state"><h2>404 — Page introuvable</h2><p>Repartez depuis l’accueil ou explorez nos séjours.</p><a class="button button--primary" href="index.html">Retour à l’accueil</a> <a class="button button--outline" href="packages.html">Voir les séjours</a></div></section>`;
}

function initReveals() {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  document.querySelectorAll(".section-heading, .destination-card, .offer-card, .feature").forEach((element) => observer.observe(element));
}

function addStructuredData(key, data) {
  document.querySelector(`[data-generated-schema="${key}"]`)?.remove();
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.dataset.generatedSchema = key;
  script.textContent = JSON.stringify(data);
  document.head.append(script);
}

export function initPage() {
  const page = main()?.dataset.page;
  if (!page) return;
  if (page === "home") renderHome();
  else if (page === "flights") renderFlights();
  else if (page === "packages") renderPackages();
  else if (page === "omra") renderOmra();
  else if (page === "destinations") renderDestinations();
  else if (page === "about") renderAbout();
  else if (page === "contact") renderContact();
  else if (page === "legal") renderLegal();
  else renderNotFound();
  const currentTitle = main().querySelector("h1")?.textContent || document.title;
  addStructuredData("breadcrumbs", {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: translate("home"), item: new URL("index.html", location.href).href },
      { "@type": "ListItem", position: 2, name: currentTitle, item: location.href }
    ]
  });
  if (page === "packages" && !new URLSearchParams(location.search).has("id")) {
    addStructuredData("offer-catalog", {
      "@context": "https://schema.org",
      "@type": "OfferCatalog",
      name: `Séjours ${config.name} — prix indicatifs`,
      itemListElement: packages.map((item) => ({
        "@type": "Offer",
        name: item.title,
        priceCurrency: "TND",
        price: item.price,
        url: new URL(`package.html?id=${encodeURIComponent(item.id)}`, location.href).href,
        description: "Tarif indicatif à confirmer auprès de Safar Tunisie."
      }))
    });
  }
}

document.addEventListener("safar:currencychange", () => {
  const page = main()?.dataset.page;
  if (page === "flights") {
    document.querySelectorAll("[data-price-tnd]").forEach((element) => {
      element.textContent = formatPrice(Number(element.dataset.priceTnd));
    });
  } else if (page && ["home", "packages", "destinations", "omra"].includes(page)) {
    initPage();
  }
});
