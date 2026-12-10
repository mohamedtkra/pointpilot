import type { Program, Region } from "@/lib/types";

/**
 * Baseline cents-per-point values are PointPilot's own estimates of a "good"
 * redemption. They decide the "use points" vs "pay cash" verdict.
 */
export const PROGRAMS: Program[] = [
  // Bank programs (transferable points)
  { id: "amex_mr", name: "American Express Membership Rewards", shortName: "Amex MR", kind: "bank", countries: ["US"], baselineCpp: 1.6, url: "https://global.americanexpress.com/rewards" },
  { id: "chase_ur", name: "Chase Ultimate Rewards", shortName: "Chase UR", kind: "bank", countries: ["US"], baselineCpp: 1.6, url: "https://ultimaterewardspoints.chase.com" },
  { id: "citi_ty", name: "Citi ThankYou Points", shortName: "Citi TY", kind: "bank", countries: ["US"], baselineCpp: 1.5, url: "https://www.thankyou.com" },
  { id: "capone", name: "Capital One Miles", shortName: "Capital One", kind: "bank", countries: ["US"], baselineCpp: 1.5, url: "https://www.capitalone.com/learn-grow/money-management/capital-one-travel-transfer-partners/" },
  { id: "bilt", name: "Bilt Rewards", shortName: "Bilt", kind: "bank", countries: ["US"], baselineCpp: 1.6, url: "https://www.biltrewards.com" },
  { id: "amex_ca_mr", name: "American Express Membership Rewards (Canada)", shortName: "Amex MR Canada", kind: "bank", countries: ["CA"], baselineCpp: 1.5, url: "https://www.americanexpress.com/en-ca/rewards/membership-rewards/" },
  { id: "rbc_avion", name: "RBC Avion", shortName: "RBC Avion", kind: "bank", countries: ["CA"], baselineCpp: 1.4, url: "https://www.rbcrewards.com" },
  // Airline programs
  { id: "aeroplan", name: "Air Canada Aeroplan", shortName: "Aeroplan", kind: "airline", countries: [], baselineCpp: 1.5, url: "https://www.aircanada.com/aeroplan" },
  { id: "united", name: "United MileagePlus", shortName: "United", kind: "airline", countries: [], baselineCpp: 1.2, url: "https://www.united.com/mileageplus" },
  { id: "flying_blue", name: "Air France-KLM Flying Blue", shortName: "Flying Blue", kind: "airline", countries: [], baselineCpp: 1.3, url: "https://www.flyingblue.com" },
  { id: "virgin", name: "Virgin Atlantic Flying Club", shortName: "Virgin Atlantic", kind: "airline", countries: [], baselineCpp: 1.4, url: "https://www.virginatlantic.com/flying-club" },
  { id: "avios_ba", name: "British Airways Club (Avios)", shortName: "BA Avios", kind: "airline", countries: [], baselineCpp: 1.4, url: "https://www.britishairways.com/travel/the-club" },
  { id: "aadvantage", name: "American AAdvantage", shortName: "AAdvantage", kind: "airline", countries: [], baselineCpp: 1.5, url: "https://www.aa.com/aadvantage" },
  { id: "delta", name: "Delta SkyMiles", shortName: "Delta", kind: "airline", countries: [], baselineCpp: 1.1, url: "https://www.delta.com/skymiles" },
  { id: "ana", name: "ANA Mileage Club", shortName: "ANA", kind: "airline", countries: [], baselineCpp: 1.5, url: "https://www.ana.co.jp/en/us/amc/" },
  { id: "krisflyer", name: "Singapore Airlines KrisFlyer", shortName: "KrisFlyer", kind: "airline", countries: [], baselineCpp: 1.4, url: "https://www.singaporeair.com/krisflyer" },
  { id: "asia_miles", name: "Cathay Pacific Asia Miles", shortName: "Asia Miles", kind: "airline", countries: [], baselineCpp: 1.3, url: "https://www.cathaypacific.com/asiamiles" },
  { id: "lifemiles", name: "Avianca LifeMiles", shortName: "LifeMiles", kind: "airline", countries: [], baselineCpp: 1.5, url: "https://www.lifemiles.com" },
  { id: "turkish", name: "Turkish Airlines Miles&Smiles", shortName: "Miles&Smiles", kind: "airline", countries: [], baselineCpp: 1.3, url: "https://www.turkishairlines.com/en-int/miles-and-smiles/" },
  { id: "emirates", name: "Emirates Skywards", shortName: "Skywards", kind: "airline", countries: [], baselineCpp: 1.1, url: "https://www.emirates.com/skywards" },
  { id: "qatar", name: "Qatar Airways Privilege Club (Avios)", shortName: "Qatar Avios", kind: "airline", countries: [], baselineCpp: 1.4, url: "https://www.qatarairways.com/privilegeclub" },
];

const BY_ID = new Map(PROGRAMS.map((p) => [p.id, p]));

export function findProgram(id: string): Program | undefined {
  return BY_ID.get(id);
}

export function programName(id: string): string {
  return BY_ID.get(id)?.shortName ?? id;
}

/** Which airlines each program commonly books in each destination region (sample-data routing). */
export const PROGRAM_CARRIERS: Record<string, Partial<Record<Region, string[]>>> = {
  aeroplan: { north_america: ["Air Canada", "United"], europe: ["Lufthansa", "Air Canada", "Swiss"], asia: ["ANA", "Air Canada", "EVA Air"], africa: ["Ethiopian", "Brussels Airlines", "Lufthansa"], middle_east: ["Turkish Airlines"], latin_america: ["Copa", "Avianca"], oceania: ["Air New Zealand"] },
  united: { north_america: ["United"], europe: ["United", "Lufthansa"], asia: ["United", "ANA"], africa: ["United", "Brussels Airlines", "Ethiopian"], middle_east: ["Turkish Airlines"], latin_america: ["United", "Copa"], oceania: ["United"] },
  flying_blue: { north_america: ["Delta"], europe: ["Air France", "KLM"], africa: ["Air France", "KLM", "Kenya Airways"], asia: ["KLM", "Korean Air"], middle_east: ["Air France"], latin_america: ["Air France", "Aeromexico"] },
  virgin: { north_america: ["Delta"], europe: ["Virgin Atlantic"], asia: ["ANA"], africa: ["Virgin Atlantic", "Air France"] },
  avios_ba: { north_america: ["American"], europe: ["British Airways", "Iberia"], middle_east: ["Qatar Airways"], africa: ["Royal Air Maroc", "British Airways"], asia: ["Japan Airlines", "Cathay Pacific"], latin_america: ["Iberia"] },
  aadvantage: { north_america: ["American"], europe: ["American", "British Airways"], asia: ["Japan Airlines"], middle_east: ["Qatar Airways"], africa: ["Royal Air Maroc", "Qatar Airways"], latin_america: ["American"], oceania: ["Qantas"] },
  delta: { north_america: ["Delta"], europe: ["Delta", "Air France"], asia: ["Delta", "Korean Air"], africa: ["Delta", "Air France", "Kenya Airways"], latin_america: ["Delta", "Aeromexico"] },
  ana: { asia: ["ANA"], europe: ["Lufthansa", "Swiss"] },
  krisflyer: { asia: ["Singapore Airlines"], europe: ["Singapore Airlines"], oceania: ["Singapore Airlines"] },
  asia_miles: { asia: ["Cathay Pacific"], oceania: ["Cathay Pacific"], europe: ["British Airways", "Iberia"] },
  lifemiles: { europe: ["Lufthansa", "TAP Air Portugal"], latin_america: ["Avianca"], africa: ["Ethiopian", "Brussels Airlines"], asia: ["EVA Air"] },
  turkish: { europe: ["Turkish Airlines"], middle_east: ["Turkish Airlines"], africa: ["Turkish Airlines"], asia: ["Turkish Airlines"] },
  emirates: { middle_east: ["Emirates"], africa: ["Emirates"], asia: ["Emirates"], europe: ["Emirates"] },
  qatar: { middle_east: ["Qatar Airways"], asia: ["Qatar Airways"], africa: ["Qatar Airways"], europe: ["Qatar Airways"] },
};
