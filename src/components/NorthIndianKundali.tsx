import React from "react";



const BOX = 120; // base box size; will scale via viewBox



// mapping house->position (x,y) in SVG coordinates (standard North Indian chart layout)

// Accurate positions for each triangular section created by crossing diagonals

const HOUSE_POS = {

  // Outer houses (counter-clockwise)

  1: { x: 300, y: 50 },    // top center triangle (lagna)

  2: { x: 475, y: 125 },   // top-right triangle

  3: { x: 550, y: 300 },   // right-center triangle

  4: { x: 475, y: 475 },   // bottom-right triangle

  5: { x: 300, y: 550 },   // bottom-center triangle

  6: { x: 125, y: 475 },   // bottom-left triangle

  7: { x: 50, y: 300 },    // left-center triangle

  8: { x: 125, y: 125 },   // top-left triangle



  // Inner houses (center diamond)

  9: { x: 300, y: 300 },   // center triangle (pointing up)

  10: { x: 400, y: 200 },  // center-right triangle (pointing left)

  11: { x: 200, y: 200 },  // center-left triangle (pointing right)

  12: { x: 300, y: 400 }   // center-bottom triangle (pointing down)

};



const planetNames = {

  Sun: 'Surya', Moon: 'Chandra', Mars: 'Mangal', Mercury: 'Budh',

  Jupiter: 'Guru', Venus: 'Shukra', Saturn: 'Shani', Rahu: 'Rahu', Ketu: 'Ketu'

};



const planetColors = {

  Sun: '#FF6B35', Moon: '#4A90E2', Mars: '#E63946', Mercury: '#06D6A0',

  Jupiter: '#FFB703', Venus: '#F72585', Saturn: '#6C757D', Rahu: '#7209B7', Ketu: '#560BAD'

};



const signAbbreviations = {

  Aries: 'Ari', Taurus: 'Tau', Gemini: 'Gem', Cancer: 'Can', Leo: 'Leo', Virgo: 'Vir',

  Libra: 'Lib', Scorpio: 'Sco', Sagittarius: 'Sag', Capricorn: 'Cap', Aquarius: 'Aqu', Pisces: 'Pis'

};



export default function NorthIndianKundali({ planets = [], houses = [] }: { planets: any[], houses: any[] }) {

  // planets: array with { name, sign, house, degree }

  const planetsByHouse: any = {};

  for (let i = 1; i <= 12; i++) planetsByHouse[i] = [];

  planets.forEach((p: any) => {

    const h = p.house || 1;

    planetsByHouse[h].push(p);

  });



  return (

    <svg viewBox="0 0 600 600" width="100%" height="auto">

      <style>{`

        .outer { fill:none; stroke:#8B4513; stroke-width:3; }

        .line { stroke:#8B4513; stroke-width:2; stroke-linecap:round; }

        .house-num { fill:#8B4513; font-size:14px; font-weight:700; text-anchor:middle; }

        .rashi-text { fill:#C05020; font-size:16px; text-anchor:middle; font-weight:600; }

        .lord-text { fill:#654321; font-size:10px; text-anchor:middle; }

        .planet-text { font-weight:700; font-size:14px; text-anchor:middle; }

        .degree-text { fill:#666; font-size:9px; text-anchor:middle; }

      `}</style>



      {/* outer square */}

      <rect x={20} y={20} width={560} height={560} className="outer" rx="4" />



      {/* Two crossing diagonal lines forming the X */}

      <line x1={20} y1={20} x2={580} y2={580} stroke="#C7A007" strokeWidth="3" />

      <line x1={580} y1={20} x2={20} y2={580} stroke="#C7A007" strokeWidth="3" />



      {/* Inner diamond (larger, touching outer square corners) */}

      <line x1={300} y1={20} x2={580} y2={300} stroke="#C7A007" strokeWidth="2" />

      <line x1={580} y1={300} x2={300} y2={580} stroke="#C7A007" strokeWidth="2" />

      <line x1={300} y1={580} x2={20} y2={300} stroke="#C7A007" strokeWidth="2" />

      <line x1={20} y1={300} x2={300} y2={20} stroke="#C7A007" strokeWidth="2" />



      {/* House cells and labels */}

      {Object.entries(HOUSE_POS).map(([houseStr, pos]) => {

        const house = Number(houseStr);

        const houseData = houses && houses[house - 1];

        const signNumber = houseData ? houseData.signNumber : '';

        const planetsThis = planetsByHouse[house] || [];



        return (

          <g key={house}>

            {/* house number */}

            <text className="house-num" x={pos.x} y={pos.y - 25}>{house}</text>



            {/* rashi number - centered in house */}

            <text className="rashi-text" x={pos.x} y={pos.y} opacity="0.8">{signNumber}</text>



            {/* planets */}

            {planetsThis.map((p: any, i: number) => (

              <g key={p.name + i}>

                <text

                  className="planet-text"

                  x={pos.x}

                  y={pos.y + 18 + i * 16}

                  style={{ fill: planetColors[p.name as keyof typeof planetColors] }}

                >

                  {planetNames[p.name as keyof typeof planetNames] || p.name}

                </text>

              </g>

            ))}

          </g>

        );

      })}



      {/* lagna highlight (house 1 circle) */}

      <circle cx={HOUSE_POS[1].x} cy={HOUSE_POS[1].y} r={8} fill="none" stroke="#FF6B35" strokeWidth="2" opacity="0.8" />

      <text x={HOUSE_POS[1].x} y={HOUSE_POS[1].y + 3} textAnchor="middle" fill="#FF6B35" fontSize="10" fontWeight="bold">L</text>

    </svg>

  );

}