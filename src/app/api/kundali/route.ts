import { NextRequest, NextResponse } from "next/server";
import { DateTime } from "luxon";
import tzLookup from "tz-lookup";
import { julian, solar, moonposition, planetposition, sidereal, moonnode, planetelements } from "astronomia";

const toDeg = (rad: number) => (rad * 180) / Math.PI;
const norm360 = (d: number) => ((d % 360) + 360) % 360;

function getJDE(dateUTC: Date) {
  return julian.DateToJDE(dateUTC);
}

function getPlanetLongitudesUTC(dateUTC: Date) {
  const jde = getJDE(dateUTC);

  // Use mean elements for planets
  const earthEl = planetelements.mean(planetelements.earth, jde);
  const sunLon = norm360(toDeg(earthEl.lon));

  const moonPos = moonposition.position(jde);
  const moonLon = norm360(toDeg(moonPos.lon));

  const merEl = planetelements.mean(planetelements.mercury, jde);
  const venEl = planetelements.mean(planetelements.venus, jde);
  const marEl = planetelements.mean(planetelements.mars, jde);
  const jupEl = planetelements.mean(planetelements.jupiter, jde);
  const satEl = planetelements.mean(planetelements.saturn, jde);

  const merLon = norm360(toDeg(merEl.lon));
  const venLon = norm360(toDeg(venEl.lon));
  const marLon = norm360(toDeg(marEl.lon));
  const jupLon = norm360(toDeg(jupEl.lon));
  const satLon = norm360(toDeg(satEl.lon));

  // True node (ascending node) using astronomia moonnode
  // moonnode.ascending(jde) returns longitude in radians
  const nodeLon = norm360(toDeg(moonnode.ascending(jde))); // ascending node
  const rahu = norm360(nodeLon + 180); // convention: Rahu opposite ascending node
  const ketu = norm360(nodeLon);

  return {
    Sun: sunLon,
    Moon: moonLon,
    Mercury: merLon,
    Venus: venLon,
    Mars: marLon,
    Jupiter: jupLon,
    Saturn: satLon,
    Rahu: rahu,
    Ketu: ketu,
  };
}

function getGMSTHoursUTC(dateUTC: Date) {
  const jde = getJDE(dateUTC);
  const gmst = sidereal.mean(jde); // hours
  return ((gmst % 24) + 24) % 24;
}

// Ascendant (Lagna) - ecliptic ascendant approx using sidereal time
function getAscendantUTC(dateUTC: Date, lat: number, lon: number) {
  const gmst = getGMSTHoursUTC(dateUTC);
  const lstHours = gmst + lon / 15;
  const lstDeg = norm360(lstHours * 15);
  const latRad = (lat * Math.PI) / 180;
  const lstRad = (lstDeg * Math.PI) / 180;
  const eps = (23.439291111 * Math.PI) / 180;

  // accurate formula for ecliptic ascendant:
  const sinEps = Math.sin(eps);
  const cosEps = Math.cos(eps);

  const x = Math.sin(lstRad) * cosEps - Math.tan(latRad) * sinEps;
  const y = Math.cos(lstRad);
  const ascRad = Math.atan2(x, y);
  const ascDeg = norm360(toDeg(ascRad));
  return ascDeg;
}

function degToRashi(deg: number) {
  const idx = Math.floor(norm360(deg) / 30);
  const names = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
  return names[idx];
}

function getNakshatra(deg: number) {
  const nak = [
    "Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra",
    "Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni",
    "Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha",
    "Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha",
    "Purva Bhadrapada","Uttara Bhadrapada","Revati"
  ];
  const idx = Math.floor(norm360(deg) / (360 / 27));
  const fraction = (norm360(deg) % (360 / 27)) / (360 / 27);
  return { name: nak[idx], index: idx, fraction };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { year, month, day, hour, minute, latitude, longitude, timezoneName } = body;

    if (![year, month, day].every(Boolean) || (latitude == null) || (longitude == null)) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Determine timezone name if not provided
    const tzName = timezoneName || tzLookup(latitude, longitude);
    // Build a Luxon DateTime in that zone using local time user gave (so DST handled)
    const dtLocal = DateTime.fromObject({
      year, month, day, hour: hour || 0, minute: minute || 0, second: 0
    }, { zone: tzName });

    // Convert to JS Date UTC
    const utcDate = dtLocal.toUTC().toJSDate();

    const planetLongs = getPlanetLongitudesUTC(utcDate);
    const asc = getAscendantUTC(utcDate, latitude, longitude);

    const planets = Object.entries(planetLongs).map(([name, deg]) => ({
      name,
      degree: +deg.toFixed(6),
      rashi: degToRashi(deg),
      nakshatra: getNakshatra(deg).name
    }));

    // houses: equal-house cusps starting from asc
    const houses = Array.from({ length: 12 }).map((_, i) => {
      const cusp = norm360(asc + i * 30);
      return { number: i + 1, cusp: +cusp.toFixed(6), rashi: degToRashi(cusp) };
    });

    return NextResponse.json({
      status: "ok",
      timezone: tzName,
      utc: utcDate.toISOString(),
      ascendant: { degree: +asc.toFixed(6), rashi: degToRashi(asc) },
      planets,
      houses
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "server error", details: String(err) }, { status: 500 });
  }
}
