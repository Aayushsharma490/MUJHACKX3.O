'use client';

interface KundaliChartProps {
  planets: any[];
  houses: any[];
  ascendant: string;
}

const zodiacSigns: Record<string, string> = {
  Aries: 'Ari', Taurus: 'Tau', Gemini: 'Gem', Cancer: 'Can',
  Leo: 'Leo', Virgo: 'Vir', Libra: 'Lib', Scorpio: 'Sco',
  Sagittarius: 'Sag', Capricorn: 'Cap', Aquarius: 'Aqu', Pisces: 'Pis'
};

export default function KundaliChart({ planets, houses, ascendant }: KundaliChartProps) {
  const planetNames: Record<string, string> = {
    Sun: 'Surya', Moon: 'Chandra', Mars: 'Mangal', Mercury: 'Budh',
    Jupiter: 'Guru', Venus: 'Shukra', Saturn: 'Shani', Rahu: 'Rahu', Ketu: 'Ketu'
  };

  // Group planets by house
  const planetsByHouse: Record<number, any[]> = {};
  for (let i = 1; i <= 12; i++) {
    planetsByHouse[i] = [];
  }
  planets.forEach((planet: any) => {
    const house = planet.house || 1;
    if (house >= 1 && house <= 12) {
      planetsByHouse[house].push(planet);
    }
  });

  const chartData = {
    planets,
    houses,
    ascendant: { rashi: ascendant },
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 bg-[#3A1F00] min-h-screen">
      {/* Title */}
      <h2 className="text-yellow-400 text-3xl font-bold mb-8 tracking-wide">Kundali</h2>

      {/* Diamond Layout */}
      <div className="relative w-[360px] h-[360px] sm:w-[450px] sm:h-[450px] bg-[#3A1F00] text-yellow-400">
        {/* Outer border */}
        <div
          className="absolute w-full h-full border-2 border-yellow-700"
          style={{
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
          }}
        ></div>

        {/* Two crossing diagonal lines */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 500 500"
          className="absolute inset-0"
        >
          <line x1="0" y1="0" x2="500" y2="500" stroke="#C7A007" strokeWidth="2" />
          <line x1="500" y1="0" x2="0" y2="500" stroke="#C7A007" strokeWidth="2" />
        </svg>

        {/* Houses */}
        {chartData.houses.map((item: any, i: number) => {
          const positions = [
            { top: '50%', left: '50%' },   // 1 - center (lagna)
            { top: '25%', left: '75%' },   // 2 - top right
            { top: '50%', left: '90%' },   // 3 - right
            { top: '75%', left: '75%' },   // 4 - bottom right
            { top: '90%', left: '50%' },   // 5 - bottom
            { top: '75%', left: '25%' },   // 6 - bottom left
            { top: '50%', left: '10%' },   // 7 - left
            { top: '25%', left: '25%' },   // 8 - top left
            { top: '10%', left: '50%' },   // 9 - top
            { top: '25%', left: '50%' },   // 10 - top center
            { top: '75%', left: '50%' },   // 11 - bottom center
            { top: '50%', left: '25%' },   // 12 - left center
          ];

          const pos = positions[i];
          const houseNumber = i + 1;
          const planetsInHouse = planetsByHouse[houseNumber] || [];

          return (
            <div
              key={i}
              className="absolute text-center"
              style={{
                top: pos.top,
                left: pos.left,
                transform: 'translate(-50%, -50%)',
                width: '80px',
              }}
            >
              {/* Planet names */}
              <div className="text-xs font-medium mt-1 space-y-0.5 leading-tight">
                {planetsInHouse.map((planet: any) => (
                  <div key={planet.name}>{planetNames[planet.name] || planet.name}</div>
                ))}
              </div>

              {/* Lagna mark */}
              {houseNumber === 1 && (
                <div className="text-xs mt-1 font-bold text-yellow-300">Lagna</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}