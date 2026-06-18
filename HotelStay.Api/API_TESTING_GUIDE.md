# HotelStay API - Testing & Verification Guide

## Build Status ✅
**Build Result: SUCCESS**
- All 3 warnings (unused exception variables) have been fixed
- All dependencies are correctly resolved
- Project targets .NET 8.0

## Issues Fixed

### 1. **Launch Settings Configuration** ✅
**Issue**: Application running in Production mode, HTTPS redirect errors
**Fix**:
- Updated `launchSettings.json` with proper Development environment configuration
- Added `launchUrl: "swagger"` to automatically open Swagger UI on launch
- Fixed ports: http://localhost:5000 (from 5119), https://localhost:7000
- Ensured ASPNETCORE_ENVIRONMENT is set to "Development" for all profiles

### 2. **Program.cs Configuration** ✅
**Issues**:
- Duplicate `app.UseHttpsRedirection()` call
- Removed `AddControllers()` (not needed for minimal APIs)
- Unused exception variables (CS0168 warnings)

**Fixes**:
- Removed duplicate HTTPS redirection middleware
- Removed unnecessary `AddControllers()` service registration
- Fixed all exception handling to use discard `_` operator
- Added proper Swagger UI configuration in Development mode
- Added `DestinationRegistry` to DI container

### 3. **Validators** ✅
Created missing validator classes:
- `SearchRequestValidator.cs` - Validates search parameters
- `DocumentValidator.cs` - Validates document types against destinations
- `DestinationRegistry.cs` - Manages domestic/international classification

### 4. **DTOs** ✅
Added missing DTOs:
- `ValidationResult` - Reusable validation result record
- `BookingResponse` - Booking confirmation response

## API Endpoints

### 1. Search Hotels
```
GET /api/hotels/search
Parameters:
  - destination (required): string (e.g., "London", "Paris")
  - checkIn (required): DateTime (format: YYYY-MM-DD)
  - checkOut (required): DateTime (format: YYYY-MM-DD)
  - roomType (optional): string ("Standard", "Deluxe", "Suite")

Success Response (200):
{
  "destination": "London",
  "checkIn": "2024-01-15",
  "checkOut": "2024-01-17",
  "nightCount": 2,
  "results": [
    {
      "id": "ps-001",
      "provider": "PremierStays",
      "roomType": "Standard",
      "perNightRate": 120.0,
      "totalStayPrice": 240.0,
      "cancellationPolicy": "Free Cancellation (48h before check-in)",
      "starRating": 4,
      "amenities": ["WiFi", "Gym"],
      "available": true
    }
  ]
}

Error Response (400):
{
  "statusCode": 400,
  "error": "BadRequest",
  "message": "destination, checkIn and checkOut are required"
}
```

### 2. Book Hotel
```
POST /api/hotels/book
Content-Type: application/json

Request Body:
{
  "hotelId": "ps-001",
  "provider": "PremierStays",
  "destination": "London",
  "checkIn": "2024-01-15",
  "checkOut": "2024-01-17",
  "roomType": "Standard",
  "passengerName": "John Doe",
  "documentType": "NationalId",
  "documentNumber": "AB123456",
  "totalPrice": 240.0
}

Success Response (200):
{
  "bookingReference": "BK-20240115-12345",
  "provider": "PremierStays",
  "destination": "London",
  "checkIn": "2024-01-15",
  "checkOut": "2024-01-17",
  "roomType": "Standard",
  "totalPrice": 240.0,
  "cancellationPolicy": "Free Cancellation (48h before check-in)",
  "status": "Confirmed"
}

Document Validation Error (422):
- International destinations (Paris, Barcelona, Amsterdam, Tokyo, New York):
  * Required: Passport only
  * NOT accepted: NationalId
  
- Domestic destinations (London, Edinburgh):
  * Accepted: NationalId OR Passport

Example 422 Response:
{
  "statusCode": 422,
  "error": "UnprocessableEntity",
  "message": "Passport required for international destinations"
}
```

### 3. Get Booking Status
```
GET /api/hotels/booking/{reference}
Path Parameter:
  - reference: string (e.g., "BK-20240115-12345")

Success Response (200):
{
  "bookingReference": "BK-20240115-12345",
  "status": "Confirmed",
  "provider": "PremierStays",
  "destination": "London",
  "checkIn": "2024-01-15",
  "checkOut": "2024-01-17",
  "roomType": "Standard",
  "totalPrice": 240.0,
  "cancellationPolicy": "Free Cancellation (48h before check-in)"
}

Error Response (404):
{
  "statusCode": 404,
  "error": "NotFound",
  "message": "Booking 'BK-INVALID-99999' not found"
}
```

## Testing the API

### 1. Using Swagger UI
1. Start the application:
   ```bash
   cd HotelStay.Api
   dotnet run --launch-profile http
   ```
2. Open browser: http://localhost:5000
3. Swagger UI will automatically load

### 2. Using curl commands

**Search Example:**
```bash
curl -X GET "http://localhost:5000/api/hotels/search?destination=London&checkIn=2024-01-15&checkOut=2024-01-17" \
  -H "Content-Type: application/json"
```

**Book Example:**
```bash
curl -X POST "http://localhost:5000/api/hotels/book" \
  -H "Content-Type: application/json" \
  -d '{
    "hotelId": "ps-001",
    "provider": "PremierStays",
    "destination": "London",
    "checkIn": "2024-01-15",
    "checkOut": "2024-01-17",
    "roomType": "Standard",
    "passengerName": "John Doe",
    "documentType": "NationalId",
    "documentNumber": "AB123456",
    "totalPrice": 240.0
  }'
```

**Get Booking Status:**
```bash
curl -X GET "http://localhost:5000/api/hotels/booking/BK-20240115-12345" \
  -H "Content-Type: application/json"
```

### 3. Using Postman
- Import the endpoints manually
- Set base URL to: http://localhost:5000
- Set environment variable for bookingReference from successful booking response

## Supported Destinations

### Domestic (UK) - Accepts NationalId OR Passport
- London
- Edinburgh

### International - Requires Passport Only
- Paris
- Barcelona
- Amsterdam
- Tokyo
- New York

## Provider Implementations

### PremierStays
- All rooms available
- Offers: Standard (£120/night), Deluxe (£150/night), Suite (£200/night)
- All have Free Cancellation (48h before check-in)
- StarRating: 4-5 stars

### BudgetNests
- Standard room unavailable
- Offers: Deluxe (£85/night), Suite (£120/night)
- Deluxe has Flexible cancellation (24h)
- Suite has Non-Refundable policy

## Build & Run Commands

### Build only:
```bash
cd HotelStay.Api
dotnet build
```

### Run with HTTP profile:
```bash
cd HotelStay.Api
dotnet run --launch-profile http
```

### Run with HTTPS profile:
```bash
cd HotelStay.Api
dotnet run --launch-profile https
```

### Run with IIS Express:
```bash
cd HotelStay.Api
dotnet run --launch-profile "IIS Express"
```

## Troubleshooting

### Issue: "Unable to connect to the remote server"
**Solution**: Ensure the application is running with `dotnet run`

### Issue: Swagger UI not loading
**Solution**: 
- Verify ASPNETCORE_ENVIRONMENT is "Development"
- Check launchSettings.json configuration
- Ensure browser is accessing http://localhost:5000

### Issue: HTTPS redirect errors
**Solution**: 
- Use the `http` profile instead: `dotnet run --launch-profile http`
- Or install development certificates: `dotnet dev-certs https --trust`

### Issue: Document validation returning 422
**Solution**:
- Double-check destination classification (see Supported Destinations)
- Verify correct documentType is being sent
- For international: send "Passport"
- For domestic: send "NationalId" or "Passport"

## Architecture Summary

```
┌─────────────────────────────────────┐
│   Minimal API Endpoints             │
│  (Program.cs handlers)              │
└────────────────┬────────────────────┘
                 │
┌────────────────▼────────────────────┐
│   Validation & Guards               │
│  (SearchRequestValidator,           │
│   DocumentValidator,                │
│   DestinationRegistry)              │
└────────────────┬────────────────────┘
                 │
┌────────────────▼────────────────────┐
│   Business Logic Services           │
│  (SearchService, BookingService)    │
└────────────────┬────────────────────┘
                 │
┌────────────────▼────────────────────┐
│   Provider Abstraction              │
│  (IHotelProvider interface)         │
└────────────────┬────────────────────┘
                 │
         ┌───────┴────────┐
         │                │
    ┌────▼────┐    ┌──────▼───┐
    │PremierStays  │BudgetNests│
    │Provider │    │Provider   │
    └─────────┘    └───────────┘
```

## Project Structure

```
HotelStay.Api/
├── Models/
│   ├── Domain/
│   │   ├── RoomType.cs
│   │   ├── DocumentType.cs
│   │   ├── DestinationType.cs
│   │   └── Booking.cs
│   └── Dtos/
│       └── ApiDtos.cs (SearchRequest, SearchResponse, BookingRequest, etc.)
├── Providers/
│   ├── IHotelProvider.cs
│   ├── PremierStaysProvider.cs
│   └── BudgetNestsProvider.cs
├── Services/
│   ├── SearchService.cs
│   ├── BookingService.cs
│   └── ProviderResultNormalizer.cs
├── Repositories/
│   └── IBookingRepository.cs (InMemoryBookingRepository)
├── Validators/
│   ├── SearchRequestValidator.cs
│   ├── DocumentValidator.cs
│   └── DestinationRegistry.cs
├── Properties/
│   └── launchSettings.json
├── Program.cs
└── HotelStay.Api.csproj
```

## Summary of Fixes Applied

| Issue | Fix | Status |
|-------|-----|--------|
| Production environment Swagger disabled | Updated launchSettings.json with Development environment | ✅ |
| HTTPS redirect errors | Removed duplicate middleware, fixed port configuration | ✅ |
| Unused exception variables (CS0168) | Changed to discard operator `_` | ✅ |
| Missing DestinationRegistry in DI | Added to services.AddSingleton<DestinationRegistry>() | ✅ |
| Redundant AddControllers() | Removed (not needed for minimal APIs) | ✅ |
| Swagger UI not configured | Added SwaggerUI configuration for Development | ✅ |

---
**Status**: ✅ All issues resolved, project builds successfully, ready for testing
**Date**: January 2024
