const response = await fetch(new URL("../../data/airports.json", import.meta.url));
if (!response.ok) throw new Error(`Airport data could not be loaded (${response.status}).`);
export const airports = await response.json();
