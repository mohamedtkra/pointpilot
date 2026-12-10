/**
 * Airline identity for badges: IATA code and a brand-like color.
 * We draw our own code badges instead of copying airline logos (trademarks).
 * When a licensed logo URL comes from the data provider (Duffel), it is shown instead.
 */
export const AIRLINES: Record<string, { code: string; color: string }> = {
  "Air Canada": { code: "AC", color: "#d22630" },
  United: { code: "UA", color: "#005daa" },
  Lufthansa: { code: "LH", color: "#05164d" },
  Swiss: { code: "LX", color: "#e2001a" },
  ANA: { code: "NH", color: "#13448f" },
  "EVA Air": { code: "BR", color: "#00704a" },
  Ethiopian: { code: "ET", color: "#078930" },
  "Brussels Airlines": { code: "SN", color: "#0a2a5c" },
  "Turkish Airlines": { code: "TK", color: "#c70a0c" },
  Copa: { code: "CM", color: "#0032a0" },
  Avianca: { code: "AV", color: "#d6001c" },
  "Air New Zealand": { code: "NZ", color: "#111111" },
  "Air France": { code: "AF", color: "#002157" },
  KLM: { code: "KL", color: "#00a1de" },
  "Kenya Airways": { code: "KQ", color: "#b3121b" },
  "Korean Air": { code: "KE", color: "#0064de" },
  Aeromexico: { code: "AM", color: "#0b2343" },
  Delta: { code: "DL", color: "#003366" },
  "Virgin Atlantic": { code: "VS", color: "#da0530" },
  "British Airways": { code: "BA", color: "#075aaa" },
  Iberia: { code: "IB", color: "#d7192d" },
  "Royal Air Maroc": { code: "AT", color: "#a6192e" },
  American: { code: "AA", color: "#0078d2" },
  "Japan Airlines": { code: "JL", color: "#cc0000" },
  "Cathay Pacific": { code: "CX", color: "#006564" },
  "Qatar Airways": { code: "QR", color: "#5c0632" },
  Qantas: { code: "QF", color: "#e40000" },
  "Singapore Airlines": { code: "SQ", color: "#1d2b5a" },
  Emirates: { code: "EK", color: "#c8102e" },
  "TAP Air Portugal": { code: "TP", color: "#00893d" },
  Alaska: { code: "AS", color: "#01426a" },
  Etihad: { code: "EY", color: "#8a6d1e" },
};

/** Program badge colors follow the program's airline or bank. */
export const PROGRAM_COLORS: Record<string, { code: string; color: string }> = {
  amex_mr: { code: "AX", color: "#006fcf" },
  amex_ca_mr: { code: "AX", color: "#006fcf" },
  chase_ur: { code: "UR", color: "#117aca" },
  citi_ty: { code: "TY", color: "#056dae" },
  capone: { code: "C1", color: "#004977" },
  bilt: { code: "BI", color: "#111111" },
  rbc_avion: { code: "RB", color: "#005daa" },
  aeroplan: { code: "AC", color: "#d22630" },
  united: { code: "UA", color: "#005daa" },
  flying_blue: { code: "FB", color: "#002157" },
  virgin: { code: "VS", color: "#da0530" },
  avios_ba: { code: "BA", color: "#075aaa" },
  aadvantage: { code: "AA", color: "#0078d2" },
  delta: { code: "DL", color: "#003366" },
  ana: { code: "NH", color: "#13448f" },
  krisflyer: { code: "SQ", color: "#1d2b5a" },
  asia_miles: { code: "CX", color: "#006564" },
  lifemiles: { code: "LM", color: "#d6001c" },
  turkish: { code: "TK", color: "#c70a0c" },
  emirates: { code: "EK", color: "#c8102e" },
  qatar: { code: "QR", color: "#5c0632" },
};

export function airlineBadge(name: string): { code: string; color: string } {
  return AIRLINES[name] ?? { code: name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "??", color: "#5b6478" };
}
