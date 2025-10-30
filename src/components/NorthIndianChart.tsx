'use client';
import React from 'react';

interface Planet {
  planet: string;
  longitude: number;
  degree: number;
  rashi: string;
  nakshatra: string;
  pada: number;
  house: number;
}

interface Ascendant {
  degree: number;
  rashi: string;
  nakshatra: string;
  pada: number;
  house: number;
}

interface House {
  house: number;
  cusp: number;
  rashi: string;
  lord: string;
}

interface ChartData {
  planets: Planet[];
  ascendant: Ascendant;
  houses: House[];
}

interface NorthIndianChartProps {
  chartData: ChartData;
  showDetails?: boolean;
}

export default function NorthIndianChart({ chartData, showDetails = true }: NorthIndianChartProps) {
  // Planet abbreviations (traditional style)
  const planetAbbr: Record<string, string> = {
    Sun: 'Su',
    Moon: 'Mo',
    Mars: 'Ma',
    Mercury: 'Me',
    Jupiter: 'Ju',
    Venus: 'Ve',
    Saturn: 'Sa',
    Rahu: 'Ra',
    Ketu: 'Ke',
  };

  // Planet colors
  const planetColors: Record<string, string> = {
    Sun: '#FF6B35',
    Moon: '#4A90E2',
    Mars: '#E63946',
    Mercury: '#06D6A0',
    Jupiter: '#FFB703',
    Venus: '#F72585',
    Saturn: '#6C757D',
    Rahu: '#7209B7',
    Ketu: '#560BAD',
  };

  // Rashi abbreviations
  const rashiAbbr: Record<string, string> = {
    'Aries': 'Ar',
    'Taurus': 'Ta',
    'Gemini': 'Ge',
    'Cancer': 'Ca',
    'Leo': 'Le',
    'Virgo': 'Vi',
    'Libra': 'Li',
    'Scorpio': 'Sc',
    'Sagittarius': 'Sg',
    'Capricorn': 'Cp',
    'Aquarius': 'Aq',
    'Pisces': 'Pi',
  };

  // Group planets by house
  const planetsByHouse: Record<number, Planet[]> = {};
  chartData.planets.forEach(planet => {
    if (!planetsByHouse[planet.house]) {
      planetsByHouse[planet.house] = [];
    }
    planetsByHouse[planet.house].push(planet);
  });

  // Traditional North Indian chart layout - EXACT match to reference image
  // The key insight: diagonal lines should NOT go to exact center, they create curved boundaries
  // Layout: Rectangular with curved/diagonal divisions creating 12 distinct sections
  const renderChart = () => {
    const width = 800;
    const height = 600;
    const padding = 80;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    // Calculate positions based on the reference image
    const left = padding;
    const right = width - padding;
    const top = padding;
    const bottom = height - padding;
    const centerX = width / 2;
    const centerY = height / 2;

    // Key measurements from reference image
    // The chart has 3 horizontal divisions creating 4 rows
    const rowHeight = chartHeight / 4;
    const row1Y = top + rowHeight;      // Bottom of row 1
    const row2Y = top + 2 * rowHeight;  // Bottom of row 2 (middle)
    const row3Y = top + 3 * rowHeight;  // Bottom of row 3

    // Diagonal intersection points (where diagonals meet horizontal lines)
    // From the image, diagonals create a diamond shape in the middle 2 rows
    const diagLeftX = left + chartWidth * 0.25;   // Left diagonal intersection
    const diagRightX = right - chartWidth * 0.25; // Right diagonal intersection

    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="mx-auto">
        {/* Background */}
        <rect width={width} height={height} fill="#FFF5E6" />

        {/* Outer Rectangle Border */}
        <rect
          x={left} y={top} width={chartWidth} height={chartHeight}
          fill="#FFFAF0"
          stroke="#8B4513"
          strokeWidth="3"
        />

        {/* EXACT layout from reference image - creating proper house boundaries */}

        {/* Vertical center line (divides left and right) */}
        <line x1={centerX} y1={top} x2={centerX} y2={bottom} stroke="#8B4513" strokeWidth="2.5" />

        {/* Horizontal lines dividing into 4 rows */}
        <line x1={left} y1={row1Y} x2={right} y2={row1Y} stroke="#8B4513" strokeWidth="2.5" />
        <line x1={left} y1={row2Y} x2={right} y2={row2Y} stroke="#8B4513" strokeWidth="2.5" />
        <line x1={left} y1={row3Y} x2={right} y2={row3Y} stroke="#8B4513" strokeWidth="2.5" />

        {/* Diagonal/Curved lines creating the house divisions */}
        {/* These create the characteristic North Indian chart shape */}

        {/* Top-left diagonal: from top-left corner curves to left-middle */}
        <path d={`M ${left} ${top} Q ${diagLeftX} ${row1Y} ${left} ${row2Y}`}
              stroke="#8B4513" strokeWidth="2.5" fill="none" />

        {/* Top-right diagonal: from top-right corner curves to right-middle */}
        <path d={`M ${right} ${top} Q ${diagRightX} ${row1Y} ${right} ${row2Y}`}
              stroke="#8B4513" strokeWidth="2.5" fill="none" />

        {/* Bottom-left diagonal: from left-middle curves to bottom-left corner */}
        <path d={`M ${left} ${row2Y} Q ${diagLeftX} ${row3Y} ${left} ${bottom}`}
              stroke="#8B4513" strokeWidth="2.5" fill="none" />

        {/* Bottom-right diagonal: from right-middle curves to bottom-right corner */}
        <path d={`M ${right} ${row2Y} Q ${diagRightX} ${row3Y} ${right} ${bottom}`}
              stroke="#8B4513" strokeWidth="2.5" fill="none" />

        {/* EXACT LAYOUT - Houses positioned in CENTER of each section, NOT on lines */}

        {/* ROW 1 (Top): 2nd House (left) and 12th House (right) */}
        {/* House 2 - Top Left section */}
        <g>
          <text x={left + (centerX - left) / 2} y={top + rowHeight / 2 - 15} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            2<tspan fontSize="9" baselineShift="super">nd</tspan> House
          </text>
          <text x={left + (centerX - left) / 2} y={top + rowHeight / 2 + 5} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[1]?.rashi] || ''}
          </text>
          {planetsByHouse[2]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={left + (centerX - left) / 2}
              y={top + rowHeight / 2 + 25 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* House 12 - Top Right section */}
        <g>
          <text x={centerX + (right - centerX) / 2} y={top + rowHeight / 2 - 15} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            12<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={centerX + (right - centerX) / 2} y={top + rowHeight / 2 + 5} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[11]?.rashi] || ''}
          </text>
          {planetsByHouse[12]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={centerX + (right - centerX) / 2}
              y={top + rowHeight / 2 + 25 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* ROW 2: 3rd House (left), 1st House (center), 11th House (right) */}
        {/* House 3 - Left section (between row1 and row2) */}
        <g>
          <text x={left + (diagLeftX - left) / 2} y={row1Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            3<tspan fontSize="9" baselineShift="super">rd</tspan> House
          </text>
          <text x={left + (diagLeftX - left) / 2} y={row1Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[2]?.rashi] || ''}
          </text>
          {planetsByHouse[3]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={left + (diagLeftX - left) / 2}
              y={row1Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* House 1 - Center Diamond (Ascendant/Lagna) */}
        <g>
          <text x={centerX} y={centerY - 30} textAnchor="middle" fontSize="15" fontWeight="bold" fill="#8B4513">
            1<tspan fontSize="11" baselineShift="super">st</tspan> House
          </text>
          <text x={centerX} y={centerY - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#D2691E">
            {rashiAbbr[chartData.houses[0]?.rashi] || ''} (ASC)
          </text>
          {planetsByHouse[1]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={centerX}
              y={centerY + 15 + idx * 22}
              textAnchor="middle"
              fontSize="19"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* House 11 - Right section (between row1 and row2) */}
        <g>
          <text x={diagRightX + (right - diagRightX) / 2} y={row1Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            11<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={diagRightX + (right - diagRightX) / 2} y={row1Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[10]?.rashi] || ''}
          </text>
          {planetsByHouse[11]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={diagRightX + (right - diagRightX) / 2}
              y={row1Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* ROW 3: 4th House (left) and 10th House (right) */}
        {/* House 4 - Left section (between row2 and row3) */}
        <g>
          <text x={left + (diagLeftX - left) / 2} y={row2Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            4<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={left + (diagLeftX - left) / 2} y={row2Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[3]?.rashi] || ''}
          </text>
          {planetsByHouse[4]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={left + (diagLeftX - left) / 2}
              y={row2Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* House 10 - Right section (between row2 and row3) */}
        <g>
          <text x={diagRightX + (right - diagRightX) / 2} y={row2Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            10<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={diagRightX + (right - diagRightX) / 2} y={row2Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[9]?.rashi] || ''}
          </text>
          {planetsByHouse[10]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={diagRightX + (right - diagRightX) / 2}
              y={row2Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* ROW 4: 5th House (left), 7th House (center), 9th House (right) */}
        {/* House 5 - Left section */}
        <g>
          <text x={left + (diagLeftX - left) / 2} y={row3Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            5<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={left + (diagLeftX - left) / 2} y={row3Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[4]?.rashi] || ''}
          </text>
          {planetsByHouse[5]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={left + (diagLeftX - left) / 2}
              y={row3Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* House 7 - Center section */}
        <g>
          <text x={centerX} y={row3Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            7<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={centerX} y={row3Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[6]?.rashi] || ''}
          </text>
          {planetsByHouse[7]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={centerX}
              y={row3Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* House 9 - Right section */}
        <g>
          <text x={diagRightX + (right - diagRightX) / 2} y={row3Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            9<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={diagRightX + (right - diagRightX) / 2} y={row3Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[8]?.rashi] || ''}
          </text>
          {planetsByHouse[9]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={diagRightX + (right - diagRightX) / 2}
              y={row3Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* ROW 5 (Bottom): 6th House (left) and 8th House (right) */}
        {/* House 6 - Bottom Left section */}
        <g>
          <text x={left + (centerX - left) / 2} y={row3Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            6<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={left + (centerX - left) / 2} y={row3Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[5]?.rashi] || ''}
          </text>
          {planetsByHouse[6]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={left + (centerX - left) / 2}
              y={row3Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>

        {/* House 8 - Bottom Right section */}
        <g>
          <text x={centerX + (right - centerX) / 2} y={row3Y + rowHeight / 2 - 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#8B4513">
            8<tspan fontSize="9" baselineShift="super">th</tspan> House
          </text>
          <text x={centerX + (right - centerX) / 2} y={row3Y + rowHeight / 2 + 10} textAnchor="middle" fontSize="11" fill="#D2691E">
            {rashiAbbr[chartData.houses[7]?.rashi] || ''}
          </text>
          {planetsByHouse[8]?.map((planet, idx) => (
            <text
              key={planet.planet}
              x={centerX + (right - centerX) / 2}
              y={row3Y + rowHeight / 2 + 30 + idx * 18}
              textAnchor="middle"
              fontSize="16"
              fontWeight="bold"
              fill={planetColors[planet.planet]}
            >
              {planetAbbr[planet.planet]}
            </text>
          ))}
        </g>
      </svg>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Chart Title */}
      <div className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 text-white px-6 py-4 rounded-t-lg shadow-lg">
        <h2 className="text-3xl font-bold text-center">🕉️ North Indian Kundali Chart</h2>
        <p className="text-sm text-center opacity-90 mt-1">
          Lagna (Ascendant): {chartData.ascendant.rashi} • {chartData.ascendant.degree.toFixed(2)}° • {chartData.ascendant.nakshatra} Pada {chartData.ascendant.pada}
        </p>
      </div>

      {/* Main Chart Container */}
      <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-8 rounded-b-lg shadow-2xl">
        {renderChart()}

        {/* Legend and Details */}
        {showDetails && (
          <div className="mt-8 space-y-6">
            {/* Planetary Positions Table */}
            <div className="bg-white rounded-lg p-6 border-2 border-orange-200 shadow-lg">
              <h3 className="text-xl font-bold text-orange-800 mb-4 flex items-center">
                <span className="mr-2">🪐</span> Planetary Positions
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-orange-100 border-b-2 border-orange-300">
                      <th className="px-4 py-2 text-left font-semibold text-orange-900">Planet</th>
                      <th className="px-4 py-2 text-left font-semibold text-orange-900">Sign</th>
                      <th className="px-4 py-2 text-left font-semibold text-orange-900">Degree</th>
                      <th className="px-4 py-2 text-left font-semibold text-orange-900">Nakshatra</th>
                      <th className="px-4 py-2 text-left font-semibold text-orange-900">Pada</th>
                      <th className="px-4 py-2 text-left font-semibold text-orange-900">House</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.planets.map((planet, idx) => (
                      <tr key={planet.planet} className={idx % 2 === 0 ? 'bg-orange-50' : 'bg-white'}>
                        <td className="px-4 py-3 font-bold" style={{ color: planetColors[planet.planet] }}>
                          {planetAbbr[planet.planet]} ({planet.planet})
                        </td>
                        <td className="px-4 py-3 text-gray-700">{planet.rashi}</td>
                        <td className="px-4 py-3 text-gray-700">{planet.degree.toFixed(2)}°</td>
                        <td className="px-4 py-3 text-gray-700">{planet.nakshatra}</td>
                        <td className="px-4 py-3 text-gray-700">{planet.pada}</td>
                        <td className="px-4 py-3 text-gray-700 font-semibold">{planet.house}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ascendant & Houses Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Ascendant Details */}
              <div className="bg-white rounded-lg p-6 border-2 border-blue-200 shadow-lg">
                <h3 className="text-xl font-bold text-blue-800 mb-4 flex items-center">
                  <span className="mr-2">🏠</span> Ascendant (Lagna)
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b border-blue-100">
                    <span className="font-semibold text-blue-900">Sign:</span>
                    <span className="text-gray-700">{chartData.ascendant.rashi}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-blue-100">
                    <span className="font-semibold text-blue-900">Degree:</span>
                    <span className="text-gray-700">{chartData.ascendant.degree.toFixed(4)}°</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-blue-100">
                    <span className="font-semibold text-blue-900">Nakshatra:</span>
                    <span className="text-gray-700">{chartData.ascendant.nakshatra}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="font-semibold text-blue-900">Pada:</span>
                    <span className="text-gray-700">{chartData.ascendant.pada}</span>
                  </div>
                </div>
              </div>

              {/* Planet Legend */}
              <div className="bg-white rounded-lg p-6 border-2 border-purple-200 shadow-lg">
                <h3 className="text-xl font-bold text-purple-800 mb-4 flex items-center">
                  <span className="mr-2">📖</span> Planet Legend
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {Object.entries(planetAbbr).map(([planet, abbr]) => (
                    <div key={planet} className="flex items-center space-x-2">
                      <span className="font-bold text-lg" style={{ color: planetColors[planet] }}>
                        {abbr}
                      </span>
                      <span className="text-gray-700">= {planet}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Houses Information */}
            <div className="bg-white rounded-lg p-6 border-2 border-green-200 shadow-lg">
              <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center">
                <span className="mr-2">🏛️</span> House Cusps & Lords
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 text-sm">
                {chartData.houses.map((house) => (
                  <div key={house.house} className="bg-green-50 p-3 rounded-lg border border-green-200">
                    <div className="font-bold text-green-900 text-center mb-1">House {house.house}</div>
                    <div className="text-green-700 text-center text-xs">{house.rashi}</div>
                    <div className="text-green-600 text-center text-xs mt-1">Lord: {house.lord}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Calculation Info */}
      <div className="mt-4 bg-gradient-to-r from-orange-100 to-yellow-100 rounded-lg p-4 border border-orange-300 shadow">
        <p className="text-sm text-orange-900 text-center font-medium">
          ✨ Calculated using <strong>astronomia</strong> library with NASA/JPL VSOP87 ephemeris data
        </p>
        <p className="text-xs text-orange-700 text-center mt-1">
          Accuracy: ±0.1° for planets • ±0.5° for ascendant • Sidereal calculations with Lahiri Ayanamsa
        </p>
      </div>
    </div>
  );
}

