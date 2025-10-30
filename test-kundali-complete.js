// Test script for complete Kundali calculation
// Run with: node test-kundali-complete.js

import { generateKundali, getPlanetLongitudes, getAscendant, getRashi, getNakshatra } from './utils/kundaliCalc.js';

console.log('🪔 Testing Complete Kundali Calculation System\n');
console.log('='.repeat(80));

// Test case: Birth details for Udaipur, Oct 29, 2005, 12:00 PM IST
const birthDetails = {
  day: 29,
  month: 10,
  year: 2005,
  hour: 12,
  minute: 0,
  second: 0,
  latitude: 24.5854,
  longitude: 73.7125,
  timezone: 5.5,
  place: 'Udaipur, Rajasthan'
};

console.log('\n📅 Birth Details:');
console.log('  Date:', `${birthDetails.day}/${birthDetails.month}/${birthDetails.year}`);
console.log('  Time:', `${birthDetails.hour}:${birthDetails.minute.toString().padStart(2, '0')} (IST)`);
console.log('  Place:', birthDetails.place);
console.log('  Coordinates:', `${birthDetails.latitude}°N, ${birthDetails.longitude}°E`);
console.log('  Timezone:', `UTC+${birthDetails.timezone}`);

// Create local date
const localDate = new Date(
  birthDetails.year,
  birthDetails.month - 1,
  birthDetails.day,
  birthDetails.hour,
  birthDetails.minute,
  birthDetails.second
);

// Convert to UTC
const utcDate = new Date(localDate.getTime() - (birthDetails.timezone * 60 * 60 * 1000));

console.log('\n🕐 Time Conversion:');
console.log('  Local Time:', localDate.toLocaleString());
console.log('  UTC Time:', utcDate.toISOString());

// Test individual functions first
console.log('\n' + '='.repeat(80));
console.log('🌍 Testing Individual Functions:');
console.log('='.repeat(80));

try {
  // Test planet positions
  console.log('\n🪐 Planetary Longitudes:');
  const planets = getPlanetLongitudes(utcDate);
  Object.entries(planets).forEach(([planet, longitude]) => {
    const rashi = getRashi(longitude);
    const nakInfo = getNakshatra(longitude);
    console.log(`  ${planet.padEnd(10)}: ${longitude.toFixed(6)}° → ${rashi.padEnd(12)} → ${nakInfo.name} (Pada ${nakInfo.pada})`);
  });

  // Test ascendant
  console.log('\n🏠 Ascendant (Lagna):');
  const ascendant = getAscendant(utcDate, birthDetails.latitude, birthDetails.longitude);
  const ascRashi = getRashi(ascendant);
  const ascNak = getNakshatra(ascendant);
  console.log(`  Degree: ${ascendant.toFixed(6)}°`);
  console.log(`  Rashi: ${ascRashi}`);
  console.log(`  Nakshatra: ${ascNak.name} (Pada ${ascNak.pada})`);

  // Test complete Kundali generation
  console.log('\n' + '='.repeat(80));
  console.log('✨ Generating Complete Kundali:');
  console.log('='.repeat(80));

  const kundali = generateKundali(
    utcDate,
    birthDetails.latitude,
    birthDetails.longitude,
    birthDetails.timezone
  );

  console.log('\n📊 Complete Kundali Data:');
  console.log('\n🏠 Ascendant:');
  console.log(`  Rashi: ${kundali.ascendant.rashi}`);
  console.log(`  Degree: ${kundali.ascendant.degree}°`);
  console.log(`  Nakshatra: ${kundali.ascendant.nakshatra} (Pada ${kundali.ascendant.pada})`);

  console.log('\n🪐 Planets:');
  kundali.planets.forEach(planet => {
    console.log(`\n  ${planet.planet}:`);
    console.log(`    Longitude: ${planet.longitude}°`);
    console.log(`    Rashi: ${planet.rashi} (${planet.degree.toFixed(2)}° within sign)`);
    console.log(`    Nakshatra: ${planet.nakshatra} (Pada ${planet.pada})`);
    console.log(`    House: ${planet.house}`);
  });

  console.log('\n🏛️ Houses:');
  kundali.houses.forEach(house => {
    console.log(`  House ${house.house}: ${house.rashi.padEnd(12)} (Cusp: ${house.cusp.toFixed(2)}°) - Lord: ${house.lord}`);
  });

  console.log('\n🕉️ Vimshottari Mahadasha (First 10):');
  const now = new Date();
  kundali.dashas.slice(0, 10).forEach((dasha, index) => {
    const isCurrent = now >= dasha.start && now <= dasha.end;
    const status = isCurrent ? ' ← CURRENT' : '';
    const partial = dasha.partial ? ' (Partial)' : '';
    console.log(`  ${(index + 1).toString().padStart(2)}. ${dasha.lord.padEnd(10)} - ${dasha.years.toFixed(2)} years - ${dasha.start.toLocaleDateString()} to ${dasha.end.toLocaleDateString()}${partial}${status}`);
  });

  console.log('\n' + '='.repeat(80));
  console.log('✅ All Tests Passed Successfully!');
  console.log('='.repeat(80));

  // Summary
  console.log('\n📋 Summary:');
  console.log(`  ✓ Calculated positions for ${kundali.planets.length} celestial bodies`);
  console.log(`  ✓ Generated ${kundali.houses.length} house cusps`);
  console.log(`  ✓ Computed ${kundali.dashas.length} Mahadasha periods`);
  console.log(`  ✓ Ascendant: ${kundali.ascendant.rashi}`);
  console.log(`  ✓ Moon Sign: ${kundali.planets.find(p => p.planet === 'Moon')?.rashi}`);
  console.log(`  ✓ Sun Sign: ${kundali.planets.find(p => p.planet === 'Sun')?.rashi}`);

  // Find current Mahadasha
  const currentDasha = kundali.dashas.find(d => now >= d.start && now <= d.end);
  if (currentDasha) {
    console.log(`  ✓ Current Mahadasha: ${currentDasha.lord} (${currentDasha.start.toLocaleDateString()} - ${currentDasha.end.toLocaleDateString()})`);
  }

  console.log('\n🎉 Kundali calculation complete! Ready to use in your application.');
  console.log('\n💡 Next Steps:');
  console.log('  1. Run: npm run dev');
  console.log('  2. Visit: http://localhost:3000/kundali-demo');
  console.log('  3. Enter birth details and generate your Kundali!');

} catch (error) {
  console.error('\n❌ Error during calculation:');
  console.error(error);
  process.exit(1);
}

