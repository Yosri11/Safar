const languages = ["fr", "ar", "en"];
const dictionaries = Object.fromEntries(await Promise.all(languages.map(async (language) => {
  const response = await fetch(new URL(`../data/i18n/${language}.json`, import.meta.url));
  if (!response.ok) throw new Error(`Translation data (${language}) could not be loaded (${response.status}).`);
  return [language, await response.json()];
})));

const saved = localStorage.getItem("safar-language");
export let currentLanguage = dictionaries[saved] ? saved : "fr";

export function translate(key) {
  return dictionaries[currentLanguage]?.[key] || dictionaries.fr[key] || key;
}

export function setLanguage(language) {
  if (!dictionaries[language]) return;
  currentLanguage = language;
  localStorage.setItem("safar-language", language);
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translate(element.dataset.i18n);
  });
  document.dispatchEvent(new CustomEvent("safar:languagechange", { detail: { language } }));
}

export function initI18n() {
  setLanguage(currentLanguage);
}
