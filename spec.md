# Specification: HotelStay Discovery and Reservation Engine (.NET & React Edition)

This document defines the unified API contracts, endpoints, validations, and data models of the migrated HotelStay platform.

## 1. Unified Types and RoomType Enum

The C# Domain and DTO layers implement these structures which serialize to camelCase JSON:

### RoomType Enum
- `Standard`
- `Deluxe`
- `Suite`

### DocumentType Enum
- `Passport`
- `NationalId` (Serializes to `nationalId` / binds from `NationalID`)

### HotelRoom DTO (camelCase output representation)
```json
{
  "id": "PremierStays_PremierRoyalLondon_Deluxe",
  "hotelName": "Premier Royal London",
  "providerId": "PremierStays",
  "roomType": "Deluxe",
  "ratePerNight": 180.0,
  "totalPrice": 540.0,
  "cancellationPolicy": "FreeCancellation up to 48h before check-in",
  "amenities": ["WiFi", "Swimming Pool"],
  "starRating": 5,
  "isAvailable": true
}
```

### ReservationRequest DTO
```json
{
  "destination": "London",
  "checkIn": "2026-07-20",
  "checkOut": "2026-07-23",
  "roomType": "Deluxe",
  "ratePerNight": 180.0,
  "totalPrice": 540.0,
  "hotelName": "Premier Royal London",
  "providerId": "PremierStays",
  "guestName": "John Doe",
  "documentType": "Passport",
  "documentNumber": "PASS12345"
}
```

### ReservationResponse DTO
```json
{
  "referenceNumber": "HS-ABC123",
  "hotelName": "Premier Royal London",
  "providerId": "PremierStays",
  "roomType": "Deluxe",
  "guestName": "John Doe",
  "checkIn": "2026-07-20",
  "checkOut": "2026-07-23",
  "totalPrice": 540.0,
  "cancellationPolicy": "FreeCancellation up to 48h before check-in",
  "documentValidated": true,
  "documentType": "Passport",
  "documentNumber": "PASS12345",
  "reservedAt": "2026-06-18T21:39:46.1234567Z"
}
```

---

## 2. Supported Cities

### Domestic Cities
- `London`
- `Manchester`

### International Cities
- `Paris`
- `Delhi`
- `New York`

---

## 3. Destination and Document Validation Rules

### City and Document Constraints
- If the `destination` is an **International City**:
  - `documentType` MUST be `Passport`.
  - Any other document type is rejected with a `422 Unprocessable Entity` status.
- If the `destination` is a **Domestic City**:
  - `documentType` can be EITHER `NationalID` OR `Passport`.

### Length Check
- The `documentNumber` must have a length of **at least 5 characters**.

---

## 4. API Endpoints

### `GET /api/hotels/search` (also supports `/hotels/search`)
Query Parameters:
- `destination` (string, required)
- `checkIn` (string, required, format YYYY-MM-DD)
- `checkOut` (string, required, format YYYY-MM-DD)
- `roomType` (string, optional: "Standard", "Deluxe", "Suite")

Validations:
- Returns `400 Bad Request` if destination, checkIn, or checkOut is missing/empty.
- Returns `400 Bad Request` if checkIn/checkOut format is not `YYYY-MM-DD`.
- Returns `400 Bad Request` if checkOut is not strictly after checkIn.
- Returns `400 Bad Request` if roomType is provided but not one of the supported types.
- Returns `400 Bad Request` if destination is unsupported.

Response:
- Returns `200 OK` with JSON array of available, normalized `HotelRoom` objects.
- Error response layout: `{ "error": "Warning message" }`

### `POST /api/hotels/reserve` (also supports `/hotels/reserve`)
Payload: `ReservationRequest` DTO (JSON)

Validations:
- Verifies all parameter fields.
- Checks document types match the destination (Passport for international; Passport or NationalID for domestic).
- Returns `422 Unprocessable Entity` if the document is invalid (mismatch or length < 5).
- Returns `400 Bad Request` if payload parameters are missing or checkIn/checkOut dates are invalid.

Response:
- Generates a random alphanumeric reference `HS-XXXXXX` (6 characters).
- Returns `201 Created` with a `ReservationResponse` JSON object.
- Error response layout: `{ "error": "Warning message" }`

### `GET /api/hotels/reservation/{reference}` (also supports `/hotels/reservation/{reference}`)
Path Parameters:
- `reference` (string, required)

Response:
- Returns `404 Not Found` if the booking reference is not found in the repository: `{ "error": "Error details" }`.
- Returns `200 OK` with `ReservationResponse` details if found.
