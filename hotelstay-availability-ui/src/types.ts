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
  id: string; // providerId_hotelId_roomType
  hotelName: string;
  providerId: "PremierStays" | "BudgetNests" | "EcoStops";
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
  providerId: "PremierStays" | "BudgetNests" | "EcoStops";
  guestName: string;
  documentType: DocumentType;
  documentNumber: string;
}

export interface ReservationResponse {
  referenceNumber: string;
  hotelName: string;
  providerId: "PremierStays" | "BudgetNests" | "EcoStops";
  roomType: RoomType;
  guestName: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  cancellationPolicy: string;
  documentValidated: boolean;
  documentType: DocumentType;
  documentNumber: string;
  reservedAt: string;
}
