import { config } from "../config.js";

export function formatPrice(amount) {
  const savedCurrency = localStorage.getItem("safar-currency");
  const currency = config.currencies.includes(savedCurrency) ? savedCurrency : "TND";
  const converted = amount * config.exchangeRates[currency];
  return new Intl.NumberFormat(document.documentElement.lang || "fr", {
    style: "currency", currency, maximumFractionDigits: currency === "TND" ? 0 : 2
  }).format(converted);
}

export function initCurrency() {
  const select = document.querySelector("#currency-select");
  const savedCurrency = localStorage.getItem("safar-currency");
  const currency = config.currencies.includes(savedCurrency) ? savedCurrency : "TND";
  if (select) select.value = currency;
}
