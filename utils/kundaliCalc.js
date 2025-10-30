// utils/kundaliCalc.js
// Complete Vedic Astrology Calculation Engine
// Uses astronomia library for accurate planetary positions
// Includes: Planets, Ascendant, Nakshatras, Houses, Vimshottari Dasha

import { julian, solar, moonposition, planetposition } from "astronomia";
// Import planet data from astronomia (default export)
import planetdata from "astronomia/data";

/*
  Complete Kundali Calculation Functions:
  - getJDEFromDate: Julian Date Epoch from JS Date (UTC)
  - getPlanetLongitudes: Ecliptic longitudes for all planets + Rahu/Ketu
  - getAscendant: Lagna calculation using sidereal time
  - getRashi: Zodiac sign from degree
  - getNakshatra: Nakshatra with pada calculation
  - getHouseForDegree: House placement for planets
  - computeVimshottari: Complete Mahadasha sequence with dates
  - generateKundali: Main function to generate complete Kundali data
*/

const toDegrees = rad => (rad * 180) / Math.PI;
const toRadians = deg => (deg * Math.PI) / 180;
const normalize360 = d => ((d % 360) + 360) % 360;

// Julian / JDE conversion using astronomia
export function getJDEFromDate(date /* JS Date in UTC */) {
  // astronomia expects a JS Date (UTC) -> DateToJDE handles it
  return julian.DateToJDE(date);
}

// Planet longitudes (geocentric ecliptic longitude)
export function getPlanetLongitudes(date /* JS Date UTC */) {
  const jde = getJDEFromDate(date);

  // Earth used for apparent Sun
  const earth = new planetposition.Planet(planetdata.earth);

  // Sun
  const sunPos = solar.apparentVSOP87(earth, jde);
  const sunLon = normalize360(sunPos.lon * 180 / Math.PI);

  // Moon
  const moonPos = moonposition.position(jde);
  const moonLon = normalize360(moonPos.lon * 180 / Math.PI);

  // Planets via planetposition
  const merc = new planetposition.Planet(planetdata.mercury);
  const venus = new planetposition.Planet(planetdata.venus);
  const mars = new planetposition.Planet(planetdata.mars);
  const jup = new planetposition.Planet(planetdata.jupiter);
  const sat = new planetposition.Planet(planetdata.saturn);

  const mercPos = merc.position(jde);
  const venusPos = venus.position(jde);
  const marsPos = mars.position(jde);
  const jupPos = jup.position(jde);
  const satPos = sat.position(jde);

  const mercLon = normalize360(mercPos.lon * 180 / Math.PI);
  const venusLon = normalize360(venusPos.lon * 180 / Math.PI);
  const marsLon = normalize360(marsPos.lon * 180 / Math.PI);
  const jupLon = normalize360(jupPos.lon * 180 / Math.PI);
  const satLon = normalize360(satPos.lon * 180 / Math.PI);

  // Rahu & Ketu approx (mean lunar nodes) - astronomia has node functions but simple approximation:
  // Use moon's mean ascending node = Ω (longitude of ascending node). Rahu = Ω + 180?
  // We'll use moon position and mean node from moonposition (if available), else compute approximate:
  const nodeLon = moonPos.node ? normalize360(moonPos.node * 180 / Math.PI) : normalize360(moonLon + 180);
  const rahuLon = normalize360(nodeLon + 180); // Rahu opposite Ketu depending on convention
  const ketuLon = normalize360(nodeLon);

  return {
    Sun: sunLon,
    Moon: moonLon,
    Mercury: mercLon,
    Venus: venusLon,
    Mars: marsLon,
    Jupiter: jupLon,
    Saturn: satLon,
    Rahu: normalize360(rahuLon),
    Ketu: normalize360(ketuLon),
  };
}

// Compute Greenwich Mean Sidereal Time (in hours) from JDE
// Using astronomia sidereal module
import * as sid from "astronomia/sidereal";
export function getGMSTHours(date /* JS Date UTC */) {
  const jde = getJDEFromDate(date);
  // astronomia sidereal.mean returns seconds (0-86400)
  const gmstSeconds = sid.mean(jde);
  const gmstHours = gmstSeconds / 3600; // convert to hours
  return ((gmstHours % 24) + 24) % 24;
}

// Compute Ascendant (Lagna) in ecliptic longitude degrees
// Parameters: date (JS Date UTC), latitude (degrees), longitude (degrees)
export function getAscendant(date, latitude, longitude) {
  // Steps:
  // - compute Local Sidereal Time (hours)
  const gmst = getGMSTHours(date);
  const lstHours = gmst + longitude / 15; // local sidereal time in hours
  const lst = (lstHours % 24 + 24) % 24; // 0..24

  // convert to radians
  const lstRad = (lst * 15) * Math.PI / 180; // hour angle in deg->rad
  const latRad = latitude * Math.PI / 180;
  const eps = 23.439291111 * Math.PI / 180; // obliquity rad

  // Formula from spherical trig for ecliptic ascendant:
  // asc = atan2( sin(LST) * cos(eps) - tan(lat) * sin(eps), cos(LST) )
  const x = Math.sin(lstRad) * Math.cos(eps) - Math.tan(latRad) * Math.sin(eps);
  const y = Math.cos(lstRad);
  const ascRad = Math.atan2(x, y); // in radians (ecliptic longitude of ascendant)
  let ascDeg = normalize360(toDegrees(ascRad));
  // astronomia variations may differ sign — ensure correct quadrant:
  if (ascDeg < 0) ascDeg += 360;
  return ascDeg;
}

// Rashi (zodiac) and house methods
export const rashiNames = [
  "Aries","Taurus","Gemini","Cancer","Leo","Virgo",
  "Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"
];
export function getRashi(deg) {
  return rashiNames[Math.floor(normalize360(deg) / 30)];
}

// Nakshatra list and index
export const nakshatras = [
  "Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra",
  "Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni",
  "Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha",
  "Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha",
  "Purva Bhadrapada","Uttara Bhadrapada","Revati"
];

// Get Nakshatra with Pada (quarter) information
export function getNakshatra(deg) {
  const normalizedDeg = normalize360(deg);
  const nakshatraSpan = 360 / 27; // 13.333... degrees per nakshatra
  const index = Math.floor(normalizedDeg / nakshatraSpan);
  const fraction = (normalizedDeg % nakshatraSpan) / nakshatraSpan; // 0..1 within nakshatra

  // Calculate Pada (1-4) - each nakshatra has 4 padas
  const pada = Math.floor(fraction * 4) + 1;

  return {
    name: nakshatras[index % 27],
    index: index % 27,
    fraction,
    pada,
    degree: normalizedDeg % nakshatraSpan // degree within nakshatra
  };
}

// Houses: map planet deg to house number (1..12) with first house = ascendant
export function getHouseForDegree(planetDeg, ascDeg) {
  const diff = normalize360(planetDeg - ascDeg);
  const houseIndex = Math.floor(diff / 30); // 0..11
  return houseIndex + 1;
}

/* ==== Vimshottari Mahadasha ==== */

// Standard sequence of lords starting from Ketu — but start depends on Moon's nakshatra lord
export const vimshottariSequence = [
  "Ketu","Venus","Sun","Moon","Mars","Rahu","Jupiter","Saturn","Mercury"
];
export const vimshottariYears = {
  Ketu: 7,
  Venus: 20,
  Sun: 6,
  Moon: 10,
  Mars: 7,
  Rahu: 18,
  Jupiter: 16,
  Saturn: 19,
  Mercury: 17
};

// mapping nakshatra index -> lord (0..26)
const nakshatraLords = [
  "Ketu","Venus","Sun","Moon","Mars","Rahu",
  "Jupiter","Saturn","Mercury","Ketu","Venus","Sun",
  "Moon","Mars","Rahu","Jupiter","Saturn","Mercury",
  "Ketu","Venus","Sun","Moon","Mars","Rahu",
  "Jupiter","Saturn","Mercury"
];

// Utility to add years (fractional) to a JS Date
function addYearsToDate(date, years) {
  const ms = years * 365.2425 * 24 * 3600 * 1000;
  return new Date(date.getTime() + ms);
}

export function computeVimshottari(dobUtcDate /* JS Date UTC */, moonDeg) {
  // Determine current nakshatra and fraction progressed
  const { index: nakIndex, fraction } = getNakshatra(moonDeg);
  const startingLord = nakshatraLords[nakIndex]; // e.g. "Venus" etc.

  // Find index of startingLord in vimshottariSequence
  const seq = vimshottariSequence;
  const startIdx = seq.indexOf(startingLord);

  // The mahadasha at birth starts with that planet but only leftover portion:
  // remaining fraction in that nakshatra = 1 - fraction
  const remainingFraction = 1 - fraction;

  // compute remaining years of starting dasha
  const startLordYears = vimshottariYears[startingLord];
  const startRemainingYears = remainingFraction * startLordYears;

  const result = [];
  // push starting partial dasha
  let runningYears = 0;
  const startDate = dobUtcDate;

  // Build sequence from startIdx for full cycle until maybe 120 years (sum ~120)
  const cycleOrder = [];
  for (let i = 0; i < 9; i++) cycleOrder.push(seq[(startIdx + i) % 9]);

  // Starting dasha
  let curStart = startDate;
  let curYears = startRemainingYears;
  let curEnd = addYearsToDate(curStart, curYears);
  result.push({
    lord: cycleOrder[0],
    years: +curYears.toFixed(6),
    start: new Date(curStart),
    end: new Date(curEnd),
    partial: true
  });

  // subsequent full dashas
  curStart = curEnd;
  for (let j = 1; j < 50; j++) { // limit to 50 segments (overkill)
    const lord = cycleOrder[j % cycleOrder.length];
    const years = vimshottariYears[lord];
    const nextEnd = addYearsToDate(curStart, years);
    // stop if beyond ~120 years from birth (practical)
    if (nextEnd.getFullYear() - dobUtcDate.getFullYear() > 120) break;
    result.push({
      lord,
      years,
      start: new Date(curStart),
      end: new Date(nextEnd),
      partial: false
    });
    curStart = nextEnd;
  }

  return result;
}

/* Single generate function that returns full object */
export function generateKundali(dobLocal /* object with fields or JS Date */, lat, lon, tzOffsetHours = 0) {
  // dobLocal may be JS Date in local time; user must pass UTC Date to avoid confusion.
  // For simplicity require JS Date in UTC (Date object)
  const dateUtc = dobLocal; // expecting JS Date (UTC)
  const planets = getPlanetLongitudes(dateUtc);
  const asc = getAscendant(dateUtc, lat, lon);

  // build result with complete information
  const planetEntries = Object.entries(planets).map(([p, deg]) => {
    const nakInfo = getNakshatra(deg);
    return {
      planet: p,
      longitude: +deg.toFixed(6),
      degree: +(deg % 30).toFixed(6), // degree within sign (0-30)
      rashi: getRashi(deg),
      nakshatra: nakInfo.name,
      nakIndex: nakInfo.index,
      nakFraction: +nakInfo.fraction.toFixed(6),
      pada: nakInfo.pada,
      house: getHouseForDegree(deg, asc)
    };
  });

  // dasha computed using Moon degree
  const dashas = computeVimshottari(dateUtc, planets.Moon);

  // Calculate house cusps (equal house system from ascendant)
  const houses = [];
  for (let i = 0; i < 12; i++) {
    const cuspDeg = normalize360(asc + (i * 30));
    houses.push({
      house: i + 1,
      cusp: +cuspDeg.toFixed(6),
      rashi: getRashi(cuspDeg),
      lord: getHouseLord(getRashi(cuspDeg))
    });
  }

  return {
    planets: planetEntries,
    ascendant: {
      degree: +asc.toFixed(6),
      rashi: getRashi(asc),
      nakshatra: getNakshatra(asc).name,
      pada: getNakshatra(asc).pada,
      house: 1
    },
    houses,
    dashas,
    birthDate: dateUtc.toISOString(),
    location: { latitude: lat, longitude: lon }
  };
}

// Get house lord (ruling planet) for each rashi
export function getHouseLord(rashi) {
  const lords = {
    "Aries": "Mars",
    "Taurus": "Venus",
    "Gemini": "Mercury",
    "Cancer": "Moon",
    "Leo": "Sun",
    "Virgo": "Mercury",
    "Libra": "Venus",
    "Scorpio": "Mars",
    "Sagittarius": "Jupiter",
    "Capricorn": "Saturn",
    "Aquarius": "Saturn",
    "Pisces": "Jupiter"
  };
  return lords[rashi] || "Unknown";
}
