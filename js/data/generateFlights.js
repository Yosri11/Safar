import { airports } from "./airports.js";

const routeSet = [
  ["TUN", "IST", "Tunisair"], ["TUN", "IST", "Turkish Airlines"], ["TUN", "SAW", "Pegasus"],
  ["TUN", "AYT", "Nouvelair"], ["TUN", "CAI", "EgyptAir"], ["TUN", "SSH", "Nouvelair"],
  ["TUN", "HRG", "Tunisair"], ["TUN", "DXB", "Emirates"], ["TUN", "CDG", "Transavia"],
  ["TUN", "CDG", "Air France"], ["TUN", "ORY", "Transavia"], ["TUN", "FCO", "Tunisair"],
  ["TUN", "BCN", "Nouvelair"], ["TUN", "MRS", "Tunisair"], ["TUN", "YUL", "Tunisair"],
  ["TUN", "TBS", "Turkish Airlines"], ["TUN", "TIA", "Nouvelair"], ["TUN", "JED", "Saudia"],
  ["TUN", "MED", "Saudia"], ["TUN", "DOH", "Qatar Airways"], ["MIR", "IST", "Nouvelair"],
  ["NBE", "IST", "Air Arabia"], ["DJE", "CDG", "Nouvelair"], ["TUN", "IST", "Air Arabia"],
  ["TUN", "DJE", "Tunisair"], ["TUN", "TOE", "Tunisair"], ["TUN", "SFA", "Tunisair"],
  ["TUN", "MIR", "Nouvelair"], ["SFA", "TUN", "Tunisair"], ["DJE", "TUN", "Nouvelair"],
  ["TUN", "NBE", "Tunisair"], ["TUN", "TBJ", "Tunisair"], ["MIR", "TUN", "Nouvelair"]
];
const aircraft = ["Airbus A320", "Airbus A321", "Boeing 737-800", "Airbus A330-200", "Boeing 787-9"];
const prices = [490, 565, 620, 710, 790, 890, 970, 1080, 1190, 1320, 1480, 1660, 1890, 2150, 2480, 2790, 3180];
const hash = (value) => {
  let number = 2166136261;
  for (const char of value) number = Math.imul(number ^ char.charCodeAt(0), 16777619);
  return number >>> 0;
};

function randomFor(seed) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
const pad = (value) => String(value).padStart(2, "0");
const dateLabel = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function generateFlights() {
  const flights = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const seed = hash(today.toISOString().slice(0, 10));
  for (let index = 0; index < 192; index += 1) {
    const [from, to, airline] = routeSet[index % routeSet.length];
    const random = randomFor(seed + index * 97);
    const dayOffset = index < 4 ? 14 + index * 7 : 1 + ((index * 17 + Math.floor(random() * 8)) % 89);
    const departureDate = new Date(today);
    departureDate.setDate(today.getDate() + dayOffset);
    const hour = 5 + Math.floor(random() * 18);
    const minute = [0, 10, 20, 30, 40, 50][Math.floor(random() * 6)];
    const duration = 95 + Math.floor(random() * 535);
    const stops = random() > .78 ? 1 : 0;
    const arrival = new Date(departureDate);
    arrival.setHours(hour, minute + duration);
    const origin = airports.find((airport) => airport.code === from);
    const destination = airports.find((airport) => airport.code === to);
    const departureTime = `${pad(hour)}:${pad(minute)}`;
    const arrivalTime = `${pad(arrival.getHours())}:${pad(arrival.getMinutes())}`;
    const departureISO = `${dateLabel(departureDate)}T${departureTime}:00`;
    const arrivalISO = `${dateLabel(arrival)}T${arrivalTime}:00`;
    flights.push({
      id: `ST-${String(index + 1).padStart(4, "0")}`,
      from, to, origin: origin.city, destination: destination.city,
      departure: departureISO, arrival: arrivalISO, departureTime, arrivalTime,
      duration, stops, airline, aircraft: aircraft[Math.floor(random() * aircraft.length)],
      baggage: random() > .22 ? "23 kg en soute + 8 kg cabine" : "8 kg cabine",
      price: prices[Math.floor(random() * prices.length)],
      seats: 2 + Math.floor(random() * 16),
      fareClass: ["Économique", "Économique Flex", "Premium"][Math.floor(random() * 3)]
    });
  }
  return flights;
}

export const flights = generateFlights();
