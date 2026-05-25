export type AirportCode = "NZNE" | "YSSY" | "NZRO" | "NZGB" | "NZCI" | "NZTL";

export type AirportInfo = {
  code: AirportCode;
  name: string;
  city: string;
  timezone: string;
};

export const AIRPORTS: Record<AirportCode, AirportInfo> = {
  NZNE: {
    code: "NZNE",
    name: "Dairy Flat Airport",
    city: "Auckland / Dairy Flat",
    timezone: "Pacific/Auckland",
  },
  YSSY: {
    code: "YSSY",
    name: "Sydney Airport",
    city: "Sydney",
    timezone: "Australia/Sydney",
  },
  NZRO: {
    code: "NZRO",
    name: "Rotorua Airport",
    city: "Rotorua",
    timezone: "Pacific/Auckland",
  },
  NZGB: {
    code: "NZGB",
    name: "Claris Airport",
    city: "Great Barrier Island",
    timezone: "Pacific/Auckland",
  },
  NZCI: {
    code: "NZCI",
    name: "Tuuta Airport",
    city: "Chatham Islands",
    timezone: "Pacific/Chatham",
  },
  NZTL: {
    code: "NZTL",
    name: "Lake Tekapo Airport",
    city: "Lake Tekapo",
    timezone: "Pacific/Auckland",
  },
};

export const AIRPORT_LIST = Object.values(AIRPORTS);

export function airportLabel(code: string): string {
  const airport = AIRPORTS[code as AirportCode];
  if (!airport) return code;
  return `${airport.code} · ${airport.city} (${airport.name})`;
}

export function isAirportCode(value: string): value is AirportCode {
  return Object.prototype.hasOwnProperty.call(AIRPORTS, value);
}
