import { config } from "../config.js";

const photos = {
  djerba: "photo-1533105079780-92b9be482077", istanbul: "photo-1524231757912-21f4fe3a7200",
  paris: "photo-1502602898657-3e91760cbb34", sahara: "photo-1509316785289-025f5b846b35",
  rome: "photo-1552832230-c0197dd311b5", dubai: "photo-1512453979798-5ea266f8880c",
  cairo: "photo-1572252009286-268acec5ca0a", tozeur: "photo-1539650116574-75c0c6d73f6e",
  hammamet: "photo-1519046904884-53103b34b206", tabarka: "photo-1500375592092-40eb2168fd21",
  tunis: "photo-1565967511849-76a60a516170", albania: "photo-1533105079780-92b9be482077",
  georgia: "photo-1565008576549-57569a49371d", egypt: "photo-1539650116574-75c0c6d73f6e",
  mecca: "photo-1564769625905-50e93615e769", antalya: "photo-1510414842594-a61c69b5ae57",
  barcelona: "photo-1583422409516-2895a77efded", montreal: "photo-1519178614-68673b201f36",
  medina: "photo-1591604129939-f1efa4d9f7fa", marseille: "photo-1495567720989-cebdbdd97913"
};
const image = (key) => `https://images.unsplash.com/${photos[key] || photos.djerba}?auto=format&fit=crop&w=900&q=80`;
const dateIn = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const [packageResponse, destinationResponse] = await Promise.all([
  fetch(new URL("../../data/packages.json", import.meta.url)),
  fetch(new URL("../../data/destinations.json", import.meta.url))
]);
if (!packageResponse.ok) throw new Error(`Package data could not be loaded (${packageResponse.status}).`);
if (!destinationResponse.ok) throw new Error(`Destination data could not be loaded (${destinationResponse.status}).`);

export const packages = (await packageResponse.json()).map((item, index) => ({
  ...item,
  image: image(item.photo),
  imageAlt: `${item.destination}, ${item.country}`,
  month: new Intl.DateTimeFormat("fr", { month: "long" }).format(new Date(`${dateIn(35 + index % 20)}T12:00:00`)),
  dates: [dateIn(35 + index % 20), dateIn(42 + index % 20), dateIn(49 + index % 20)],
  itinerary: [
    { day: "Jour 1", title: "Accueil et installation", text: `Arrivée à ${item.destination}, transfert et installation à l’hôtel.` },
    { day: "Jour 2", title: "Découverte accompagnée", text: `Visite des lieux incontournables de ${item.destination}, avec temps libre.` },
    { day: "Jour 3", title: "À votre rythme", text: "Profitez d’une journée libre ou choisissez une excursion facultative." }
  ],
  included: ["Hébergement sélectionné", `Assistance ${config.name}`, "Transferts indiqués au programme"],
  excluded: ["Assurance voyage", "Dépenses personnelles", "Prestations non mentionnées"]
}));
export const destinations = (await destinationResponse.json()).map((place) => ({
  ...place,
  image: image(place.photo)
}));
