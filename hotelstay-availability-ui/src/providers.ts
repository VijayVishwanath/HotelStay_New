import { HotelRoom, RoomType } from "./types.js";

export interface IHotelProvider {
  providerId: "PremierStays" | "BudgetNests" | "EcoStops";
  searchRooms(destination: string, checkIn: Date, checkOut: Date, roomType?: RoomType): Promise<HotelRoom[]>;
}

// ----------------------------------------------------
// PremierStays Provider (PascalCase, Full Details)
// ----------------------------------------------------
export interface PremierStaysRawRoom {
  HotelName: string;
  RoomType: string; // "Standard" | "Deluxe" | "Suite"
  RatePerNight: number;
  CancellationPolicy: "FreeCancellation" | "NonRefundable";
  Amenities: string[];
  StarRating: number;
}

export class PremierStaysProvider implements IHotelProvider {
  public providerId: "PremierStays" = "PremierStays";

  private getStubs(destination: string): PremierStaysRawRoom[] {
    const dest = destination.toLowerCase().trim();
    if (dest === "london" || dest === "manchester") {
      return [
        {
          HotelName: `Premier Royal ${destination}`,
          RoomType: "Deluxe",
          RatePerNight: 150.00,
          CancellationPolicy: "FreeCancellation",
          Amenities: ["High-speed Wifi", "Luxury Spa Access", "Complimentary Breakfast"],
          StarRating: 5
        },
        {
          HotelName: `Premier Royal ${destination}`,
          RoomType: "Suite",
          RatePerNight: 280.00,
          CancellationPolicy: "FreeCancellation",
          Amenities: ["High-speed Wifi", "Luxury Spa Access", "Complimentary Breakfast", "Private Butler"],
          StarRating: 5
        },
        {
          HotelName: `Premier Grand Station`,
          RoomType: "Standard",
          RatePerNight: 110.00,
          CancellationPolicy: "NonRefundable",
          Amenities: ["Free Wifi", "Fitness Center"],
          StarRating: 4
        }
      ];
    } else if (dest === "paris") {
      return [
        {
          HotelName: "Eiffel Classic Premier",
          RoomType: "Suite",
          RatePerNight: 320.00,
          CancellationPolicy: "FreeCancellation",
          Amenities: ["Eiffel Tower View", "Luxury Bath", "Champagne Service", "Gym Access"],
          StarRating: 5
        },
        {
          HotelName: "Eiffel Classic Premier",
          RoomType: "Deluxe",
          RatePerNight: 210.00,
          CancellationPolicy: "FreeCancellation",
          Amenities: ["High-speed Wifi", "Eiffel Tower View", "Continental Breakfast"],
          StarRating: 4
        }
      ];
    } else if (dest === "delhi") {
      return [
        {
          HotelName: "The Grand Palace Delhi",
          RoomType: "Suite",
          RatePerNight: 170.00,
          CancellationPolicy: "FreeCancellation",
          Amenities: ["Outdoor Pool", "Executive Club Lounge", "Complimentary Airport Shuttle", "AC"],
          StarRating: 5
        },
        {
          HotelName: "The Grand Palace Delhi",
          RoomType: "Standard",
          RatePerNight: 85.00,
          CancellationPolicy: "NonRefundable",
          Amenities: ["Free Wifi", "Air Conditioning", "Room Service"],
          StarRating: 4
        }
      ];
    } else if (dest === "new york") {
      return [
        {
          HotelName: "Manhattan Premier Heights",
          RoomType: "Suite",
          RatePerNight: 390.00,
          CancellationPolicy: "FreeCancellation",
          Amenities: ["Skyline View", "Espresso Machine", "Spa Access", "Rooftop Access"],
          StarRating: 5
        }
      ];
    }
    return [];
  }

  public async searchRooms(
    destination: string,
    checkIn: Date,
    checkOut: Date,
    roomType?: RoomType
  ): Promise<HotelRoom[]> {
    const rawRooms = this.getStubs(destination);
    
    // Calculate nights
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // Mapping and Normalizing from PascalCase
    const mapped = rawRooms.map((raw) => {
      // Map raw room types
      let mappedType: RoomType = RoomType.Standard;
      if (raw.RoomType === "Deluxe") mappedType = RoomType.Deluxe;
      else if (raw.RoomType === "Suite") mappedType = RoomType.Suite;

      const cancellationPolicyText =
        raw.CancellationPolicy === "FreeCancellation"
          ? "FreeCancellation up to 48h before check-in"
          : "NonRefundable";

      return {
        id: `PremierStays_${raw.HotelName.replace(/\s+/g, "")}_${mappedType}`,
        hotelName: raw.HotelName,
        providerId: this.providerId,
        roomType: mappedType,
        ratePerNight: raw.RatePerNight,
        totalPrice: raw.RatePerNight * nights,
        cancellationPolicy: cancellationPolicyText,
        amenities: raw.Amenities,
        starRating: raw.StarRating,
        isAvailable: true // PremierStays are always available
      };
    });

    // Filter by optional roomType
    if (roomType) {
      return mapped.filter((r) => r.roomType === roomType);
    }
    return mapped;
  }
}

// ----------------------------------------------------
// BudgetNests Provider (snake_case, Minimal Details, may have available = false)
// ----------------------------------------------------
export interface BudgetNestsRawRoom {
  hotel_name: string;
  room_type: string; // "standard" | "deluxe" | "suite"
  rate_per_night: number;
  cancellation_policy: "flexible_24h" | "non_refundable";
  available: boolean;
}

export class BudgetNestsProvider implements IHotelProvider {
  public providerId: "BudgetNests" = "BudgetNests";

  private getStubs(destination: string): BudgetNestsRawRoom[] {
    const dest = destination.toLowerCase().trim();
    if (dest === "london" || dest === "manchester") {
      return [
        {
          hotel_name: `Budget Cosy ${destination}`,
          room_type: "standard",
          rate_per_night: 69.99,
          cancellation_policy: "flexible_24h",
          available: true
        },
        {
          hotel_name: `Budget Cosy ${destination}`,
          room_type: "deluxe",
          rate_per_night: 95.00,
          cancellation_policy: "flexible_24h",
          available: true
        },
        {
          hotel_name: "London Station Dorms",
          room_type: "standard",
          rate_per_night: 42.50,
          cancellation_policy: "non_refundable",
          available: false // Should be filtered out by user constraint!
        }
      ];
    } else if (dest === "paris") {
      return [
        {
          hotel_name: "Paris Budget Rooms",
          room_type: "standard",
          rate_per_night: 75.00,
          cancellation_policy: "flexible_24h",
          available: true
        },
        {
          hotel_name: "Gare du Nord Eco Stay",
          room_type: "standard",
          rate_per_night: 58.00,
          cancellation_policy: "non_refundable",
          available: true
        },
        {
          hotel_name: "Montmartre Backpacker",
          room_type: "deluxe",
          rate_per_night: 88.00,
          cancellation_policy: "non_refundable",
          available: false // Should be filtered out!
        }
      ];
    } else if (dest === "delhi") {
      return [
        {
          hotel_name: "Delhi Budget Transit",
          room_type: "standard",
          rate_per_night: 28.00,
          cancellation_policy: "flexible_24h",
          available: true
        },
        {
          hotel_name: "Connaught Place Lodge",
          room_type: "deluxe",
          rate_per_night: 45.00,
          cancellation_policy: "non_refundable",
          available: true
        },
        {
          hotel_name: "Old Delhi Heritage Rest",
          room_type: "suite",
          rate_per_night: 70.00,
          cancellation_policy: "flexible_24h",
          available: false // Filter out!
        }
      ];
    } else if (dest === "new york") {
      return [
        {
          hotel_name: "Broadway Budget Pods",
          room_type: "standard",
          rate_per_night: 115.00,
          cancellation_policy: "flexible_24h",
          available: true
        }
      ];
    }
    return [];
  }

  public async searchRooms(
    destination: string,
    checkIn: Date,
    checkOut: Date,
    roomType?: RoomType
  ): Promise<HotelRoom[]> {
    const rawRooms = this.getStubs(destination);

    // Calculate nights
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // Mapping and Normalizing from snake_case
    const filteredAndMapped = rawRooms
      .filter((raw) => raw.available === true) // Filter out unavailable rooms as requested!
      .map((raw) => {
        // Map raw room types
        let mappedType: RoomType = RoomType.Standard;
        if (raw.room_type === "deluxe") mappedType = RoomType.Deluxe;
        else if (raw.room_type === "suite") mappedType = RoomType.Suite;

        const cancellationPolicyText =
          raw.cancellation_policy === "flexible_24h"
            ? "Flexible up to 24h before check-in"
            : "NonRefundable";

        return {
          id: `BudgetNests_${raw.hotel_name.replace(/\s+/g, "")}_${mappedType}`,
          hotelName: raw.hotel_name,
          providerId: this.providerId,
          roomType: mappedType,
          ratePerNight: raw.rate_per_night,
          totalPrice: raw.rate_per_night * nights,
          cancellationPolicy: cancellationPolicyText,
          isAvailable: true
        };
      });

    // Filter by optional roomType
    if (roomType) {
      return filteredAndMapped.filter((r) => r.roomType === roomType);
    }
    return filteredAndMapped;
  }
}

// ----------------------------------------------------
// Third Provider: EcoStops (camelCase, Modest details, Eco-rating)
// Created to satisfy scalability criteria. Can be added / removed from standard searching without altering core orchestration!
// ----------------------------------------------------
export interface EcoStopsRawRoom {
  hotelName: string;
  roomType: string; // "standard" | "deluxe" | "suite"
  ecoScore: number; // 1-5 leaf rating
  costPerNight: number;
  policy: "free_72h" | "non_refundable";
  hasCleanEnergy: boolean;
}

export class EcoStopsProvider implements IHotelProvider {
  public providerId: "EcoStops" = "EcoStops";

  private getStubs(destination: string): EcoStopsRawRoom[] {
    const dest = destination.toLowerCase().trim();
    if (dest === "london") {
      return [
        {
          hotelName: "EcoStops Green Lodge London",
          roomType: "standard",
          ecoScore: 5,
          costPerNight: 85.00,
          policy: "free_72h",
          hasCleanEnergy: true
        }
      ];
    } else if (dest === "paris") {
      return [
        {
          hotelName: "EcoStops Sustainable Paris",
          roomType: "deluxe",
          ecoScore: 4,
          costPerNight: 135.00,
          policy: "free_72h",
          hasCleanEnergy: true
        }
      ];
    } else if (dest === "delhi") {
      return [
        {
          hotelName: "EcoStops Green Oasis Delhi",
          roomType: "suite",
          ecoScore: 5,
          costPerNight: 95.00,
          policy: "non_refundable",
          hasCleanEnergy: true
        }
      ];
    }
    return [];
  }

  public async searchRooms(
    destination: string,
    checkIn: Date,
    checkOut: Date,
    roomType?: RoomType
  ): Promise<HotelRoom[]> {
    const rawRooms = this.getStubs(destination);

    // Calculate nights
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const mapped = rawRooms.map((raw) => {
      let mappedType: RoomType = RoomType.Standard;
      if (raw.roomType === "deluxe") mappedType = RoomType.Deluxe;
      else if (raw.roomType === "suite") mappedType = RoomType.Suite;

      const cancellationPolicyText =
        raw.policy === "free_72h"
          ? "Eco-flexible up to 72h before check-in"
          : "NonRefundable";

      return {
        id: `EcoStops_${raw.hotelName.replace(/\s+/g, "")}_${mappedType}`,
        hotelName: raw.hotelName,
        providerId: this.providerId,
        roomType: mappedType,
        ratePerNight: raw.costPerNight,
        totalPrice: raw.costPerNight * nights,
        cancellationPolicy: cancellationPolicyText,
        amenities: ["Solar Energy", "Refillable Amenities", `Eco Rating: ${raw.ecoScore}/5 Leaves`],
        isAvailable: true
      };
    });

    if (roomType) {
      return mapped.filter((r) => r.roomType === roomType);
    }
    return mapped;
  }
}
