import { airports } from "../data/airports.js";
import { flights } from "../data/generateFlights.js";

const latency = () => 300 + Math.floor(Math.random() * 401);
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

export async function searchFlights(criteria = {}) {
  await wait(latency());
  const departureDate = criteria.departureDate || criteria.departure;
  return flights.filter((flight) => {
    const matchesFrom = !criteria.from || flight.from === criteria.from.toUpperCase();
    const matchesTo = !criteria.to || flight.to === criteria.to.toUpperCase();
    const matchesDate = !departureDate || flight.departure.slice(0, 10) === departureDate;
    return matchesFrom && matchesTo && matchesDate;
  }).map((flight) => ({ ...flight }));
}

export async function getFlightById(id) {
  await wait(latency());
  const flight = flights.find((item) => item.id === id);
  return flight ? { ...flight } : null;
}

export async function getPopularRoutes() {
  await wait(latency());
  const cheapest = new Map();
  flights.forEach((flight) => {
    const key = `${flight.from}-${flight.to}`;
    if (!cheapest.has(key) || flight.price < cheapest.get(key).price) {
      cheapest.set(key, { from: flight.from, to: flight.to, price: flight.price });
    }
  });
  return [...cheapest.values()].slice(0, 8);
}

export async function getAirports() {
  await wait(300);
  return getAirportOptions();
}

export function getAirportOptions() {
  return airports.map((airport) => ({ ...airport }));
}

export function getAirportByCode(code) {
  return airports.find((airport) => airport.code === code) || null;
}
