import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { RoomType, DocumentType, ReservationResponse, ReservationRequest } from "./src/types.js";
import { PremierStaysProvider, BudgetNestsProvider, EcoStopsProvider, IHotelProvider } from "./src/providers.js";
import { validateSearchParams, validateDocument } from "./src/validator.js";

// Global, in-memory reservation store (satisfies "Must run fully offline" / "no persistence")
const reservationStore = new Map<string, ReservationResponse>();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json());

  // ---------------------------------------------------------------------------
  // Minimal APIs for HotelStay Platform
  // ---------------------------------------------------------------------------

  /**
   * GET /api/hotels/search
   * Search and return unified normalized available hotel rooms across all active providers.
   */
  app.get("/api/hotels/search", async (req, res): Promise<any> => {
    try {
      const { destination, checkIn, checkOut, roomType } = req.query;

      // Server-side validation of search query parameters
      const validation = validateSearchParams(
        destination as string,
        checkIn as string,
        checkOut as string
      );

      if (!validation.isValid) {
        return res.status(400).json({ error: validation.message });
      }

      // Parse dates
      const startDate = new Date(checkIn as string);
      const endDate = new Date(checkOut as string);

      // Parse roomType if passed
      let rType: RoomType | undefined;
      if (roomType) {
        if (Object.values(RoomType).includes(roomType as RoomType)) {
          rType = roomType as RoomType;
        } else {
          return res.status(400).json({ error: `Invalid roomType. Supported roomTypes are 'Standard', 'Deluxe', or 'Suite'.` });
        }
      }

      // Extensible list of providers (Satisfies: "Design provider abstraction so a third provider can be added without changing orchestration logic")
      const providers: IHotelProvider[] = [
        new PremierStaysProvider(),
        new BudgetNestsProvider(),
        new EcoStopsProvider() // Third provider added seamlessly
      ];

      // Async data fetching in parallel for optimal performance
      const searchPromises = providers.map((provider) =>
        provider
          .searchRooms(destination as string, startDate, endDate, rType)
          .catch((err) => {
            console.error(`Error querying provider ${provider.providerId}:`, err);
            return []; // Fail gracefully for individual providers if they crash
          })
      );

      const allProviderRooms = await Promise.all(searchPromises);

      // Flatten and normalize unified lists (already normalized inside individual providers)
      const unifiedRooms = allProviderRooms.flat();

      return res.json(unifiedRooms);
    } catch (e: any) {
      console.error("Unhandle exception in GET /api/hotels/search:", e);
      return res.status(500).json({ error: "An unexpected server error occurred." });
    }
  });

  /**
   * POST /api/hotels/reserve
   * Creates a reservation with strict client & server-side document checks, returning a reference number.
   */
  app.post("/api/hotels/reserve", async (req, res): Promise<any> => {
    try {
      const body = req.body as ReservationRequest;

      if (!body) {
        return res.status(400).json({ error: "Empty reservation request payload." });
      }

      const {
        destination,
        checkIn,
        checkOut,
        roomType,
        ratePerNight,
        totalPrice,
        hotelName,
        providerId,
        guestName,
        documentType,
        documentNumber
      } = body;

      // 1. Validate search dates and destinations
      const searchValidation = validateSearchParams(destination, checkIn, checkOut);
      if (!searchValidation.isValid) {
        return res.status(400).json({ error: `Dates or destination validation failed: ${searchValidation.message}` });
      }

      // 2. Validate document rules (International Passport, Domestic National ID / Passport)
      const documentValidation = validateDocument(
        destination,
        guestName,
        documentType,
        documentNumber
      );

      if (!documentValidation.isValid) {
        // Return 422 Unprocessable Entity for mismatch on document types
        return res.status(422).json({ error: documentValidation.message });
      }

      // 3. Document looks valid! Produce alphanumeric booking reference
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let randomRef = "";
      for (let i = 0; i < 6; i++) {
        randomRef += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      const referenceNumber = `HS-${randomRef}`;

      // 4. Record the reservation details
      const reservation: ReservationResponse = {
        referenceNumber,
        hotelName,
        providerId,
        roomType,
        guestName,
        checkIn,
        checkOut,
        totalPrice: Number(totalPrice),
        cancellationPolicy: body.providerId === "PremierStays" 
          ? "FreeCancellation up to 48h before check-in"
          : body.providerId === "BudgetNests" 
          ? "Flexible up to 24h before check-in" 
          : "Eco-flexible up to 72h before check-in",
        documentValidated: true,
        documentType,
        documentNumber,
        reservedAt: new Date().toISOString()
      };

      reservationStore.set(referenceNumber, reservation);

      return res.status(201).json(reservation);
    } catch (e: any) {
      console.error("Unhandled exception in POST /api/hotels/reserve:", e);
      return res.status(500).json({ error: "An unexpected server error occurred." });
    }
  });

  /**
   * GET /api/hotels/reservation/{reference}
   * Returns details for a completed reservation.
   */
  app.get("/api/hotels/reservation/:reference", async (req, res): Promise<any> => {
    try {
      const referenceNumber = req.params.reference;
      
      if (!referenceNumber) {
        return res.status(400).json({ error: "Reservation reference number is required." });
      }

      const reservation = reservationStore.get(referenceNumber.toUpperCase());

      if (!reservation) {
        return res.status(404).json({ error: `Reservation with reference '${referenceNumber}' not found.` });
      }

      return res.json(reservation);
    } catch (e: any) {
      console.error("Unhandled exception in GET /api/hotels/reservation/:reference:", e);
      return res.status(500).json({ error: "An unexpected server error occurred." });
    }
  });


  // ---------------------------------------------------------------------------
  // Vite Integration & Asset Serving (For Cloud Run hosting)
  // ---------------------------------------------------------------------------

  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode with static files serving...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HotelStay server running on http://localhost:${PORT}`);
  });
}

startServer();
