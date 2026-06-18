# Specification: HotelStay Discovery and Reservation Engine

This document defines the data models, interfaces, validation rules, and endpoint specifications for the HotelStay application.

## 1. Unified Types and RoomType Enum

```typescript
export enum RoomType {
  Standard = "Standard",
  Deluxe = "Deluxe",
  Suite = "Suite"
}

export enum DocumentType {
  Passport = "Passport",
  NationalID = "NationalID"
}

export interface HotelRoom {
  id: string; // Dynamic ID, e.g., providerId_hotelId_roomType
  hotelName: string;
  providerId: "PremierStays" | "BudgetNests";
  roomType: RoomType;
  ratePerNight: number;
  totalPrice: number;
  cancellationPolicy: string;
  amenities?: string[];
  starRating?: number;
  isAvailable: boolean;
}

export interface SearchQueryParams {
  destination: string;
  checkIn: string; // ISO Date YYYY-MM-DD
  checkOut: string; // ISO Date YYYY-MM-DD
  roomType?: RoomType;
}

export interface ReservationRequest {
  destination: string;
  checkIn: string;
  checkOut: string;
  roomType: RoomType;
  ratePerNight: number;
  totalPrice: number;
  hotelName: string;
  providerId: "PremierStays" | "BudgetNests";
  guestName: string;
  documentType: DocumentType;
  documentNumber: string;
}

export interface ReservationResponse {
  referenceNumber: string;
  hotelName: string;
  providerId: "PremierStays" | "BudgetNests";
  roomType: RoomType;
  guestName: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  cancellationPolicy: string;
  documentValidated: boolean;
}
```

---

## 2. Providers Representation (PascalCase vs. snake_case)

### PremierStays (Full details - PascalCase JSON)
```json
{
  "HotelName": "Premier Luxury London",
  "RoomType": "Suite",
  "RatePerNight": 250.00,
  "CancellationPolicy": "FreeCancellation up to 48h before check-in",
  "Amenities": ["Wifi", "Gym", "Breakfast", "Pool"],
  "StarRating": 5,
  "IsAvailable": true
}
```

### BudgetNests (Minimal details - snake_case JSON)
```json
{
  "hotel_name": "Budget Cosy London",
  "room_type": "standard",
  "rate_per_night": 79.99,
  "cancellation_policy": "flexible_24h",
  "available": false
}
```

---

## 3. Provider Contracts

```typescript
export interface IHotelProvider {
  providerId: "PremierStays" | "BudgetNests";
  searchRooms(destination: string, checkIn: Date, checkOut: Date, roomType?: RoomType): Promise<HotelRoom[]>;
}
```

---

## 4. Destination and Document Validation Rules

### City Categorization
- **Domestic Cities** (Home Country: United Kingdom):
  - `London`
  - `Manchester`
- **International Cities**:
  - `Paris`
  - `Delhi`
  - `New York`

### Validation Hierarchy
- If `destination` is an **International City**:
  - `documentType` MUST be `Passport`.
  - Any other document type is rejected with a `422 Unprocessable Entity` error.
- If `destination` is a **Domestic City**:
  - `documentType` can be EITHER `NationalID` OR `Passport`.

---

## 5. API Endpoints

### `GET /api/hotels/search`
**Query Parameters**:
- `destination` (string, required)
- `checkIn` (string, required, format YYYY-MM-DD)
- `checkOut` (string, required, format YYYY-MM-DD)
- `roomType` (string, optional)

**Validations**:
- Returns `400 Bad Request` if destination, checkIn, or checkOut is missing.
- Returns `400 Bad Request` if checkOut is not after checkIn.

### `POST /api/hotels/reserve`
**Payload**: `ReservationRequest` (JSON)
**Validations**:
- Checks all fields are populated.
- Matches document requirements (International vs. Domestic).
- Returns `422 Unprocessable Entity` if document is invalid.
- Generates a random alphanumeric booking reference (e.g., `HS-XXXXXX`).

### `GET /api/hotels/reservation/{reference}`
**Path Parameters**:
- `reference` (string, required)
**Response**:
- Returns 404 if booking reference not found.
- Returns `ReservationResponse` details if found.
