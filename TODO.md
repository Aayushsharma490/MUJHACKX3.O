# Kundali API Integration with Vedastro - Implementation Plan

## Current Status
- Kundali generation is handled client-side in astrologyApi.ts
- Need to integrate Vedastro API for accurate planetary data
- Need to create North Indian style chart rendering

## Tasks

### 1. Create API Route for Kundali Generation
- [ ] Create `src/app/api/kundali/generate/route.ts`
- [ ] Implement POST handler that accepts birth details
- [ ] Fetch data from Vedastro API: https://vedastro.org/CalculatePlanetPositions
- [ ] Transform Vedastro response to our KundaliData format
- [ ] Add proper error handling and validation

### 2. Update astrologyApi.ts
- [ ] Modify `generateKundali` function to call the new API endpoint
- [ ] Remove local calculations, use server-side API
- [ ] Update error handling for API calls

### 3. Update KundaliChart Component
- [ ] Modify `src/components/KundaliChart.tsx` for North Indian style
- [ ] Implement rotated diamond layout (45-degree rotation)
- [ ] Position planets correctly in houses
- [ ] Add proper styling for traditional look

### 4. Update Frontend Integration
- [ ] Verify `src/app/kundali/page.tsx` works with new API
- [ ] Test data flow from API to chart component
- [ ] Ensure proper loading states and error handling

### 5. Testing and Validation
- [ ] Test API endpoint with sample birth data
- [ ] Verify chart renders correctly
- [ ] Test error scenarios (invalid dates, API failures)
- [ ] Ensure responsive design works

## API Endpoint Details
- **URL**: `/api/kundali/generate`
- **Method**: POST
- **Request Body**:
```json
{
  "name": "string",
  "day": number,
  "month": number,
  "year": number,
  "hour": number,
  "minute": number,
  "latitude": number,
  "longitude": number
}
```

## Vedastro API Details
- **URL**: https://vedastro.org/CalculatePlanetPositions
- **Parameters**: year, month, day, hour, minute, second, latitude, longitude
- **Response**: Planet positions in signs

## North Indian Chart Layout
- Diamond shape rotated 45 degrees
- Houses numbered 1-12 in traditional order
- Planets displayed in their respective houses
- Traditional color scheme and styling
