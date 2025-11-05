import { NextRequest, NextResponse } from 'next/server';
import { generateKundali } from '../../../../../utils/kundaliCalcServer.js';

// Our Kundali data interfaces
interface Planet {
  name: string;
  sign: string;
  degree: number;
  house: number;
  isRetrograde: boolean;
  nakshatra: string;
  nakshatraPada: number;
  strength: string;
  benefic: boolean;
  longitude: number;
}

interface House {
  house: number;
  sign: string;
  lord: string;
  degree: number;
}

interface KundaliData {
  sunSign: string;
  moonSign: string;
  ascendant: string;
  nameRashi: string;
  zodiac: string;
  planets: Planet[];
  houses: House[];
  nakshatras: {
    sun: { name: string; lord: string; pada: number; degree: string; characteristics: string };
    moon: { name: string; lord: string; pada: number; degree: string; characteristics: string };
    ascendant: { name: string; lord: string; pada: number; degree: string; characteristics: string };
  };
  dashas: {
    current: { planet: string; startDate: string; endDate: string; level: string };
    mahadashas: Array<{ planet: string; startDate: string; endDate: string; level: string }>;
  };
  yogas: Array<{ name: string; description: string; planets: string[]; strength: string }>;
  doshas: {
    mangalDosha: boolean;
    kalSarpDosha: boolean;
    pitruDosha: boolean;
    sadheSatiActive: boolean;
  };
  predictions: {
    personality: string;
    career: string;
    finance: string;
    health: string;
    marriage: string;
    education: string;
  };
  planetaryStrengths: Array<{
    planet: string;
    shadbala: number;
    strengthPercent: number;
    status: string;
  }>;
  remedies: string[];
}

// Zodiac signs mapping
const ZODIAC_SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const rashiNames = ZODIAC_SIGNS; // Alias for compatibility

// Nakshatra data
const nakshatraList = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
const nakshatraLords = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, day, month, year, hour, minute, latitude, longitude } = body;

    // Validate required fields
    if (name === undefined || name === null ||
        day === undefined || day === null ||
        month === undefined || month === null ||
        year === undefined || year === null ||
        hour === undefined || hour === null ||
        minute === undefined || minute === null ||
        latitude === undefined || latitude === null ||
        longitude === undefined || longitude === null) {
      return NextResponse.json(
        { error: 'Missing required fields: name, day, month, year, hour, minute, latitude, longitude' },
        { status: 400 }
      );
    }

    // Validate date ranges
    if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > new Date().getFullYear()) {
      return NextResponse.json({ error: 'Invalid date values' }, { status: 400 });
    }

    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      return NextResponse.json({ error: 'Invalid time values' }, { status: 400 });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json({ error: 'Invalid latitude/longitude values' }, { status: 400 });
    }

    console.log('Generating kundali for:', { name, day, month, year, hour, minute, latitude, longitude });

    // Use our astronomical calculations
    const birthDate = new Date(year, month - 1, day, hour, minute);
    const kundaliData = generateKundali(birthDate, latitude, longitude);

    // Transform the data to match the expected KundaliData format
    const transformedData: KundaliData = {
      sunSign: kundaliData.planets.find(p => p.planet === 'Sun')?.rashi || 'Unknown',
      moonSign: kundaliData.planets.find(p => p.planet === 'Moon')?.rashi || 'Unknown',
      ascendant: kundaliData.ascendant.rashi,
      nameRashi: 'Unknown', // Will be calculated based on name
      zodiac: 'Unknown', // Will be set based on sun sign
      planets: kundaliData.planets.map(p => ({
        name: p.planet,
        sign: p.rashi,
        degree: p.degree,
        house: p.house,
        isRetrograde: false, // Simplified
        nakshatra: p.nakshatra,
        nakshatraPada: Math.floor(p.nakFraction * 4) + 1,
        strength: 'Average', // Simplified
        benefic: ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(p.planet),
        longitude: p.degree
      })),
      houses: Array.from({ length: 12 }, (_, i) => {
        const houseNum = i + 1;
        const ascIndex = rashiNames.indexOf(kundaliData.ascendant.rashi);
        const signIndex = (ascIndex + i) % 12;
        const sign = rashiNames[signIndex];
        const houseLords = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
        return {
          house: houseNum,
          sign: sign,
          lord: houseLords[signIndex],
          degree: houseNum === 1 ? kundaliData.ascendant.degree : 0 // Only ascendant has specific degree
        };
      }),
      nakshatras: {
        sun: {
          name: kundaliData.planets.find(p => p.planet === 'Sun')?.nakshatra || 'Unknown',
          lord: 'Unknown',
          pada: 1,
          degree: '0°0\'',
          characteristics: 'Represents soul, ego, authority, and life force'
        },
        moon: {
          name: kundaliData.planets.find(p => p.planet === 'Moon')?.nakshatra || 'Unknown',
          lord: 'Unknown',
          pada: 1,
          degree: '0°0\'',
          characteristics: 'Represents mind, emotions, and inner self'
        },
        ascendant: {
          name: 'Unknown',
          lord: 'Unknown',
          pada: 1,
          degree: '0°0\'',
          characteristics: 'Represents physical body, personality, and life path'
        }
      },
      dashas: {
        current: {
          planet: kundaliData.dashas[0]?.lord || 'Unknown',
          startDate: kundaliData.dashas[0]?.start.toISOString().split('T')[0] || '',
          endDate: kundaliData.dashas[0]?.end.toISOString().split('T')[0] || '',
          level: 'Mahadasha'
        },
        mahadashas: kundaliData.dashas.map(d => ({
          planet: d.lord,
          startDate: d.start.toISOString().split('T')[0],
          endDate: d.end.toISOString().split('T')[0],
          level: 'Mahadasha'
        }))
      },
      yogas: [],
      doshas: {
        mangalDosha: false,
        kalSarpDosha: false,
        pitruDosha: false,
        sadheSatiActive: false
      },
      predictions: {
        personality: 'Personality analysis based on planetary positions',
        career: 'Career analysis based on planetary positions',
        finance: 'Financial analysis based on planetary positions',
        health: 'Health analysis based on planetary positions',
        marriage: 'Marriage analysis based on planetary positions',
        education: 'Education analysis based on planetary positions'
      },
      planetaryStrengths: kundaliData.planets.map(p => ({
        planet: p.planet,
        shadbala: 500,
        strengthPercent: 50,
        status: 'Average'
      })),
      remedies: []
    };

    return NextResponse.json(transformedData);

  } catch (error) {
    console.error('Kundali generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error during kundali generation' },
      { status: 500 }
    );
  }
}
