'use client';
import { useEffect, useState } from 'react';
import { getPlanetLongitudes, getAscendant, getRashi, getNakshatra } from '@/utils/kundaliCalc';

interface KundaliChartProps {
  birthDetails: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    latitude: number;
    longitude: number;
  };
}

const zodiacSigns: Record<string, string> = {
  Aries: 'Ar', Taurus: 'Ta', Gemini: 'Ge', Cancer: 'Ca',
  Leo: 'Le', Virgo: 'Vi', Libra: 'Li', Scorpio: 'Sc',
  Sagittarius: 'Sa', Capricorn: 'Cp', Aquarius: 'Aq', Pisces: 'Pi'
};

export default function KundaliChart({ birthDetails }: KundaliChartProps) {
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function calculateChart() {
      try {
        setLoading(true);
        setError(null);

        const birthDate = new Date(Date.UTC(
          birthDetails.year,
          birthDetails.month - 1,
          birthDetails.day,
          birthDetails.hour,
          birthDetails.minute,
          0
        ));

        const planetPositions = getPlanetLongitudes(birthDate);
        const ascendant = getAscendant(birthDate, birthDetails.latitude, birthDetails.longitude);

        const houseCusps: number[] = [];
        for (let i = 0; i < 12; i++) {
          houseCusps.push((ascendant + i * 30) % 360);
        }

        const planetHouses: Record<string, number> = {};
        const planetData: Record<string, any> = {};
        
        Object.entries(planetPositions).forEach(([planet, longitude]) => {
          let house = 1;
          for (let i = 0; i < 12; i++) {
            const currentCusp = houseCusps[i];
            const nextCusp = houseCusps[(i + 1) % 12];
            if (nextCusp > currentCusp) {
              if (longitude >= currentCusp && longitude < nextCusp) {
                house = i + 1;
                break;
              }
            } else {
              if (longitude >= currentCusp || longitude < nextCusp) {
                house = i + 1;
                break;
              }
            }
          }
          planetHouses[planet] = house;
          planetData[planet] = {
            name: planet,
            longitude,
            rashi: getRashi(longitude),
            house,
            degree: longitude
          };
        });

        // Build houses data with planets
        const housesData = houseCusps.map((cusp, index) => {
          const houseNumber = index + 1;
          const planets = Object.values(planetData).filter(p => p.house === houseNumber);
          return {
            house: houseNumber,
            sign: getRashi(cusp),
            planets: planets.map(p => p.name),
            degree: cusp
          };
        });

        setChartData({
          planets: Object.values(planetData),
          houses: housesData,
          ascendant: {
            degree: ascendant,
            rashi: getRashi(ascendant)
          }
        });
      } catch (err) {
        console.error(err);
        setError('Error calculating chart');
      } finally {
        setLoading(false);
      }
    }
    calculateChart();
  }, [birthDetails]);

  const planetAbbr: Record<string, string> = {
    Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me',
    Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke'
  };

  const planetColors: Record<string, string> = {
    Sun: '#FF6B35', Moon: '#4A90E2', Mars: '#E63946', Mercury: '#06D6A0',
    Jupiter: '#FFB703', Venus: '#F72585', Saturn: '#6C757D', Rahu: '#7209B7', Ketu: '#560BAD'
  };

  if (loading) return <div className="text-center p-10">Calculating chart...</div>;
  if (error) return <div className="text-center text-red-500 p-10">{error}</div>;
  if (!chartData) return <p>No data.</p>;

  return (
    <div className="flex flex-col items-center mt-10">
      <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-3 rounded-lg shadow-lg mb-6">
        <h2 className="text-2xl font-bold text-center">🪔 North Indian Kundali Chart</h2>
      </div>

      {/* Diamond Layout Chart */}
      <div className="relative w-[500px] h-[500px] mx-auto mb-8">
        {/* Outer diamond border */}
        <div className="absolute border-4 border-amber-900 w-full h-full" style={{
          clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'
        }}></div>

        {/* Horizontal line */}
        <div className="absolute w-full border-t-2 border-amber-900 top-1/2"></div>

        {/* Vertical line */}
        <div className="absolute h-full border-l-2 border-amber-900 left-1/2"></div>

        {/* Diagonal lines */}
        <div className="absolute w-full h-full border-2 border-amber-900" style={{
          transform: 'rotate(45deg)',
          clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'
        }}></div>

        {/* 12 Houses positioned in diamond grid */}
        {chartData.houses.map((item: any, i: number) => {
          const positions = [
            { top: '65%', left: '65%' },   // 1
            { top: '75%', left: '50%' },   // 2
            { top: '65%', left: '32%' },   // 3
            { top: '50%', left: '20%' },   // 4
            { top: '35%', left: '32%' },   // 5
            { top: '25%', left: '50%' },   // 6
            { top: '35%', left: '68%' },   // 7
            { top: '50%', left: '80%' },   // 8
            { top: '15%', left: '50%' },   // 9
            { top: '35%', left: '50%' },   // 10
            { top: '50%', left: '50%' },   // 11 (center)
            { top: '75%', left: '50%' }    // 12
          ];

          const pos = positions[i];
          return (
            <div
              key={i}
              className="absolute text-center"
              style={{
                top: pos.top,
                left: pos.left,
                transform: 'translate(-50%, -50%)',
                width: '90px'
              }}
            >
              {/* House number */}
              <div className="text-lg font-bold text-amber-900">{item.house}</div>

              {/* Zodiac sign */}
              <div className="text-sm font-semibold text-amber-800 mb-1">{item.sign}</div>

              {/* Planets */}
              <div className="text-xs space-y-1">
                {item.planets.map((planet: string) => (
                  <div
                    key={planet}
                    className="font-bold px-1 py-0.5 rounded"
                    style={{
                      color: planetColors[planet],
                      backgroundColor: planetColors[planet] + '15'
                    }}
                  >
                    {planetAbbr[planet] || planet}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Lagna at center */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="w-12 h-12 border-4 border-red-500 rounded-full flex items-center justify-center">
            <div className="text-xs font-bold text-red-600">L</div>
          </div>
        </div>
      </div>

      {/* Planetary Details Table */}
      <div className="mt-6 bg-white rounded-lg shadow-lg p-6 border border-amber-200 w-full max-w-2xl">
        <h3 className="text-lg font-bold text-amber-900 mb-4 text-center">Planetary Positions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {chartData.planets.map((planet: any) => (
            <div key={planet.name} className="p-3 border border-amber-200 rounded-lg bg-amber-50">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold" style={{ color: planetColors[planet.name] }}>
                  {planetAbbr[planet.name]}
                </span>
                <span className="text-sm font-medium text-gray-700">{planet.name}</span>
              </div>
              <div className="text-xs text-amber-700 mt-1">
                <div>Rashi: {planet.rashi}</div>
                <div>House: {planet.house}</div>
                <div>Degree: {planet.degree.toFixed(1)}°</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}