// Datos de muestra para el planeta. Los nombres y síntomas están en lib/copy, en el mismo orden. Ningún caso corresponde a una persona real.
export type City = { lat: number; lon: number; cases: number };
export const CITIES: City[] = [
  { lat: 19.4, lon: -99.1, cases: 41 }, // Ciudad de México
  { lat: 4.7, lon: -74.1, cases: 28 }, // Bogotá
  { lat: -34.6, lon: -58.4, cases: 33 }, // Buenos Aires
  { lat: -23.5, lon: -46.6, cases: 37 }, // São Paulo
  { lat: 40.4, lon: -3.7, cases: 35 }, // Madrid
  { lat: 6.5, lon: 3.4, cases: 22 }, // Lagos
  { lat: -1.3, lon: 36.8, cases: 19 }, // Nairobi
  { lat: 52.5, lon: 13.4, cases: 24 }, // Berlín
  { lat: 13, lon: 77.6, cases: 52 }, // Bangalore
  { lat: -6.2, lon: 106.8, cases: 26 }, // Yakarta
  { lat: 35.7, lon: 139.7, cases: 21 }, // Tokio
  { lat: 37.8, lon: -122.4, cases: 48 }, // San Francisco
];
/** Ciudad de cada caso. */
export const CASES = [0, 4, 5, 8, 10, 11, 1, 3, 6, 7, 9, 2];
