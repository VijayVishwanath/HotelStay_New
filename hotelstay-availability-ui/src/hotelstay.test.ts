import { describe, it, expect, vi } from "vitest";
import { RoomType, DocumentType } from "./types.js";
import { PremierStaysProvider, BudgetNestsProvider, EcoStopsProvider } from "./providers.js";
import { validateDocument, validateSearchParams, validateDates } from "./validator.js";

describe("HotelStay Platform End-to-End Core Business Logic Tests", () => {
  // ---------------------------------------------------------------------------
  // 1. Provider Normalization Tests
  // ---------------------------------------------------------------------------
  describe("Provider Normalization", () => {
    it("should normalize PremierStays (PascalCase, full detail) properties to unified camelCase structure", async () => {
      const provider = new PremierStaysProvider();
      const checkIn = new Date("2026-07-01");
      const checkOut = new Date("2026-07-04"); // 3 nights

      const results = await provider.searchRooms("london", checkIn, checkOut);
      
      expect(results.length).toBeGreaterThan(0);
      const room = results[0];

      // Verify normalization details
      expect(room.providerId).toBe("PremierStays");
      expect(room.hotelName).toContain("Premier Royal");
      expect(room.ratePerNight).toBeGreaterThan(0);
      expect(room.totalPrice).toBe(room.ratePerNight * 3); // Must compute total price based on 3 nights
      expect(room.cancellationPolicy).toContain("FreeCancellation");
      expect(room.starRating).toBe(5);
      expect(room.amenities).toEqual(expect.any(Array));
    });

    it("should normalize BudgetNests (snake_case, minimal details) to unified camelCase structure", async () => {
      const provider = new BudgetNestsProvider();
      const checkIn = new Date("2026-07-01");
      const checkOut = new Date("2026-07-03"); // 2 nights

      const results = await provider.searchRooms("london", checkIn, checkOut);
      
      expect(results.length).toBeGreaterThan(0);
      const room = results[0];

      // Verify normalization details
      expect(room.providerId).toBe("BudgetNests");
      expect(room.hotelName).toContain("Budget Cosy");
      expect(room.ratePerNight).toBeGreaterThan(0);
      expect(room.totalPrice).toBe(room.ratePerNight * 2);
      expect(room.cancellationPolicy).toContain("Flexible up to 24h");
      expect(room.starRating).toBeUndefined(); // BudgetNests shouldn't have star rating (minimal)
    });
  });

  // ---------------------------------------------------------------------------
  // 2. Unavailable Room Filtering Tests
  // ---------------------------------------------------------------------------
  describe("Unavailable Room Filtering", () => {
    it("should filter out unavailable rooms from BudgetNests search results", async () => {
      const provider = new BudgetNestsProvider();
      const checkIn = new Date("2026-07-01");
      const checkOut = new Date("2026-07-03");

      const results = await provider.searchRooms("london", checkIn, checkOut);
      
      // London stubs contain:
      // - Budget Cosy London (standard) - available: true
      // - Budget Cosy London (deluxe) - available: true
      // - London Station Dorms - available: false
      
      const dormsFound = results.some(r => r.hotelName === "London Station Dorms");
      expect(dormsFound).toBe(false); // Should filter out London Station Dorms
      expect(results.length).toBe(2); // Only the 2 available rooms
    });
  });

  // ---------------------------------------------------------------------------
  // 3. Document Validation Tests
  // ---------------------------------------------------------------------------
  describe("Document Validation Rules", () => {
    it("should accept National ID or Passport for domestic destination (London)", () => {
      const resValID = validateDocument("london", "John Smith", DocumentType.NationalID, "NID1234567");
      expect(resValID.isValid).toBe(true);

      const resValPassport = validateDocument("london", "John Smith", DocumentType.Passport, "GB123456");
      expect(resValPassport.isValid).toBe(true);
    });

    it("should reject National ID and strictly require Passport for international destination (Paris)", () => {
      const resValID = validateDocument("paris", "Pierre Dubois", DocumentType.NationalID, "NID1234567");
      expect(resValID.isValid).toBe(false);
      expect(resValID.message).toContain("Passport is strictly required");

      const resValPassport = validateDocument("paris", "Pierre Dubois", DocumentType.Passport, "FR987654");
      expect(resValPassport.isValid).toBe(true);
    });

    it("should reject National ID and strictly require Passport for international destination (Delhi)", () => {
      const resValID = validateDocument("delhi", "Rahul Kumar", DocumentType.NationalID, "NID1234567");
      expect(resValID.isValid).toBe(false);
      expect(resValID.message).toContain("Passport is strictly required");

      const resValPassport = validateDocument("delhi", "Rahul Kumar", DocumentType.Passport, "IN887766");
      expect(resValPassport.isValid).toBe(true);
    });

    it("should reject document number that is shorter than 5 characters", () => {
      const result = validateDocument("london", "John Smith", DocumentType.Passport, "123");
      expect(result.isValid).toBe(false);
      expect(result.message).toContain("at least 5 alphanumeric characters");
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Booking and Search Orchestration Validation Tests
  // ---------------------------------------------------------------------------
  describe("Booking & Search Orchestration Dates Checks", () => {
    it("should fail validation if dates are empty or invalid string formats", () => {
      const res1 = validateDates("", "2026-07-03");
      expect(res1.isValid).toBe(false);

      const res2 = validateDates("2026-07-01", "not-a-date");
      expect(res2.isValid).toBe(false);
    });

    it("should fail validation if check-out date is equal to or before check-in date", () => {
      const resEqual = validateDates("2026-07-01", "2026-07-01");
      expect(resEqual.isValid).toBe(false);
      expect(resEqual.message).toContain("strictly after");

      const resBefore = validateDates("2026-07-05", "2026-07-02");
      expect(resBefore.isValid).toBe(false);
      expect(resBefore.message).toContain("strictly after");
    });

    it("should succeed validation if check-out is after check-in step", () => {
      const res = validateDates("2026-07-01", "2026-07-02");
      expect(res.isValid).toBe(true);
    });

    it("should fail validation for unsupported search destination city", () => {
      const result = validateSearchParams("tokyo", "2026-07-01", "2026-07-05");
      expect(result.isValid).toBe(false);
      expect(result.message).toContain("unsupported");
    });
  });
});
