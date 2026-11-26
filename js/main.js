import { initI18n, setLanguage } from "./i18n.js";
import { renderShell } from "./ui/shell.js";
import { initPage } from "./ui/pages.js";
import { initCurrency } from "./utils/format.js";
import { config } from "./config.js";

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Safar Tunisie offline cache was not enabled.", error);
    });
  });
}
initI18n();
document.title = document.title.replaceAll("Safar Tunisie", config.name);
document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"]').forEach((meta) => {
  meta.content = meta.content.replaceAll("Safar Tunisie", config.name);
});
document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
  const data = JSON.parse(script.textContent);
  const replaceBrand = (value) => {
    if (Array.isArray(value)) return value.map(replaceBrand);
    if (value && typeof value === "object") {
      Object.entries(value).forEach(([key, child]) => { value[key] = replaceBrand(child); });
      return value;
    }
    return typeof value === "string" ? value.replaceAll("Safar Tunisie", config.name) : value;
  };
  script.textContent = JSON.stringify(replaceBrand(data));
});
renderShell();
initCurrency();
document.addEventListener("change", (event) => {
  if (event.target.id === "language-select") {
    setLanguage(event.target.value);
    renderShell();
    initCurrency();
    initPage();
  }
  if (event.target.id === "currency-select") {
    localStorage.setItem("safar-currency", event.target.value);
    document.dispatchEvent(new CustomEvent("safar:currencychange"));
  }
});
document.addEventListener("click", (event) => {
  const button = event.target.closest(".menu-toggle");
  if (!button) return;
  const nav = document.querySelector("#primary-nav");
  const open = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!open));
  nav.classList.toggle("nav--open", !open);
});
document.addEventListener("submit", (event) => {
  if (event.target.id !== "newsletter-form") return;
  event.preventDefault();
  const form = event.target;
  if (!form.reportValidity()) return;
  form.querySelector(".form-message").textContent = document.documentElement.lang === "ar"
    ? "شكراً، تم حفظ اشتراكك على هذا الجهاز."
    : document.documentElement.lang === "en"
      ? "Thanks, your signup has been saved on this device."
      : "Merci, votre inscription est enregistrée sur cet appareil.";
  localStorage.setItem("safar-newsletter", form.querySelector('[name="email"]').value.trim());
  form.reset();
});
initPage();
