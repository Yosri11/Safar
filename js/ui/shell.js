import { config } from "../config.js";
import { currentLanguage, translate } from "../i18n.js";

const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M3 11.5 12 4l9 7.5M5.5 10v9h13v-9M9 19v-5h6v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);

export function renderShell() {
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");
  const root = location.pathname.includes("/legal/") ? "../" : "";
  const page = (href) => `${root}${href}`;
  if (header) header.innerHTML = `
    <a class="skip-link" href="#main-content">Aller au contenu</a>
    <div class="topbar"><div class="container topbar__inner">
      <a href="${esc(config.mapUrl)}" target="_blank" rel="noopener noreferrer">${esc(config.address)}</a>
      <span>${esc(config.hours)}</span><a href="tel:${esc(config.phone.replaceAll(" ", ""))}">${esc(config.phone)}</a>
    </div></div>
    <div class="container header__inner">
      <a class="brand" href="${page("index.html")}" aria-label="${esc(config.name)} — ${translate("home")}">
        <span class="brand__mark">${icon}</span><span class="brand__text">${esc(config.name)}<small>VOYAGES & DÉCOUVERTES</small></span>
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav"><span></span><span></span><span></span><span class="sr-only">Menu</span></button>
      <nav class="nav" id="primary-nav" aria-label="Navigation principale">
        <a href="${page("index.html")}" data-i18n="navHome">${translate("navHome")}</a>
        <a href="${page("flights.html")}" data-i18n="navFlights">${translate("navFlights")}</a>
        <a href="${page("packages.html")}" data-i18n="navPackages">${translate("navPackages")}</a>
        <a href="${page("omra-hajj.html")}" data-i18n="navOmra">${translate("navOmra")}</a>
        <a href="${page("destinations.html")}" data-i18n="navDestinations">${translate("navDestinations")}</a>
        <a href="${page("about.html")}" data-i18n="navAbout">${translate("navAbout")}</a>
      </nav>
      <div class="header__actions">
        <label class="sr-only" for="language-select">Langue</label>
        <select id="language-select" class="select-compact" aria-label="Langue">
          <option value="fr" ${currentLanguage === "fr" ? "selected" : ""}>FR</option>
          <option value="ar" ${currentLanguage === "ar" ? "selected" : ""}>عربي</option>
          <option value="en" ${currentLanguage === "en" ? "selected" : ""}>EN</option>
        </select>
        <label class="sr-only" for="currency-select">Devise</label>
        <select id="currency-select" class="select-compact" aria-label="Devise">
          ${config.currencies.map((currency) => `<option value="${currency}">${currency}</option>`).join("")}
        </select>
        <a class="button button--small button--primary header__contact" href="${page("contact.html")}" data-i18n="contactUs">${translate("contactUs")}</a>
      </div>
    </div>`;
  if (footer) footer.innerHTML = `
    <section class="footer-cta"><div class="container footer-cta__inner">
      <div><p class="eyebrow">${esc(config.name)}</p><h2 data-i18n="newsletter">${translate("newsletter")}</h2><p data-i18n="newsletterText">${translate("newsletterText")}</p></div>
      <form class="newsletter-form" id="newsletter-form"><label class="sr-only" for="newsletter-email">${translate("email")}</label>
        <input id="newsletter-email" name="email" type="email" placeholder="${translate("email")}" required>
        <button class="button button--accent" type="submit" data-i18n="subscribe">${translate("subscribe")}</button>
        <p class="form-message" aria-live="polite"></p>
      </form>
    </div></section>
    <div class="footer-main"><div class="container footer-grid">
      <div><a class="brand brand--footer" href="${page("index.html")}"><span class="brand__mark">${icon}</span><span class="brand__text">${esc(config.name)}<small>VOYAGES & DÉCOUVERTES</small></span></a><p data-i18n="footerText">${translate("footerText")}</p></div>
      <div><h3>Explorer</h3><a href="${page("flights.html")}">${translate("navFlights")}</a><a href="${page("packages.html")}">${translate("navPackages")}</a><a href="${page("destinations.html")}">${translate("navDestinations")}</a><a href="${page("omra-hajj.html")}">${translate("navOmra")}</a></div>
      <div><h3>Notre agence</h3><a href="${page("about.html")}">${translate("navAbout")}</a><a href="${page("contact.html")}">${translate("navContact")}</a><a href="${esc(config.mapUrl)}" target="_blank" rel="noopener noreferrer">Nous trouver sur la carte</a></div>
      <div><h3>Parlons voyage</h3><a href="tel:${esc(config.phone.replaceAll(" ", ""))}">${esc(config.phone)}</a><a href="mailto:${esc(config.email)}">${esc(config.email)}</a><a href="https://wa.me/${esc(config.whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
    </div>
    <div class="container footer-bottom"><span>© ${new Date().getFullYear()} ${esc(config.name)}</span><div><a href="${page("legal/mentions-legales.html")}">Mentions légales</a><a href="${page("legal/cgv.html")}">Conditions de vente</a><a href="${page("legal/privacy.html")}">Confidentialité</a></div></div></div>`;
}
