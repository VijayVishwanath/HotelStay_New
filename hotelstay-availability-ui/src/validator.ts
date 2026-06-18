import { DocumentType } from "./types.js";

// List of configured cities
export const DOMESTIC_CITIES = ["london", "manchester"];
export const INTERNATIONAL_CITIES = ["paris", "delhi", "new york"];

export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

/**
 * Validates check-in and check-out dates.
 */
export function validateDates(checkInStr: string, checkOutStr: string): ValidationResult {
  if (!checkInStr || !checkOutStr) {
    return { isValid: false, message: "Check-in and check-out dates are required." };
  }

  const checkIn = new Date(checkInStr);
  const checkOut = new Date(checkOutStr);

  if (isNaN(checkIn.getTime())) {
    return { isValid: false, message: "Invalid check-in date format. Use YYYY-MM-DD." };
  }
  if (isNaN(checkOut.getTime())) {
    return { isValid: false, message: "Invalid check-out date format. Use YYYY-MM-DD." };
  }

  // Check check-out is after check-in
  if (checkOut.getTime() <= checkIn.getTime()) {
    return { isValid: false, message: "Check-out date must be strictly after the check-in date." };
  }

  return { isValid: true };
}

/**
 * Validates search parameters.
 */
export function validateSearchParams(destination: string, checkInStr: string, checkOutStr: string): ValidationResult {
  if (!destination || destination.trim() === "") {
    return { isValid: false, message: "Destination city is required." };
  }

  const normalizedDest = destination.toLowerCase().trim();
  const allCities = [...DOMESTIC_CITIES, ...INTERNATIONAL_CITIES];
  if (!allCities.includes(normalizedDest)) {
    return { 
      isValid: false, 
      message: `Destination '${destination}' is unsupported. Supported cities are: ${DOMESTIC_CITIES.map(c => c.toUpperCase()).join(", ")} (Domestic) and ${INTERNATIONAL_CITIES.map(c => c.toUpperCase()).join(", ")} (International).`
    };
  }

  return validateDates(checkInStr, checkOutStr);
}

/**
 * Validates document type based on destination city.
 * - International cities: Passport is strictly required.
 * - Domestic cities: National ID or Passport is accepted.
 */
export function validateDocument(
  destination: string,
  guestName: string,
  documentType: DocumentType,
  documentNumber: string
): ValidationResult {
  if (!destination || destination.trim() === "") {
    return { isValid: false, message: "Destination is required for reservation." };
  }
  if (!guestName || guestName.trim() === "") {
    return { isValid: false, message: "Guest name is required." };
  }
  if (!documentNumber || documentNumber.trim() === "") {
    return { isValid: false, message: "Document number is required." };
  }
  if (!documentType) {
    return { isValid: false, message: "Document type is required." };
  }

  const normalizedDest = destination.toLowerCase().trim();

  // If international, ONLY Passport is allowed
  if (INTERNATIONAL_CITIES.includes(normalizedDest)) {
    if (documentType !== DocumentType.Passport) {
      return {
        isValid: false,
        message: `For International destinations like ${destination}, a Passport is strictly required.`
      };
    }
  }

  // If domestic, both Passport and National ID are okay
  if (DOMESTIC_CITIES.includes(normalizedDest)) {
    if (documentType !== DocumentType.Passport && documentType !== DocumentType.NationalID) {
      return {
        isValid: false,
        message: `For Domestic destinations like ${destination}, either National ID or Passport is required.`
      };
    }
  }

  // Document number length check to look realistic
  if (documentNumber.trim().length < 5) {
    return {
      isValid: false,
      message: "The document number must be at least 5 alphanumeric characters."
    };
  }

  return { isValid: true };
}
