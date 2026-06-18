# AI Prompts & Key Decisions

This file tracks the prompts used and key system design decisions made during the building of the HotelStay Discovery and Reservation system.

## 1. Initial Prompt & Analysis
- **Goal**: Build `HotelStay` end-to-end.
- **Decision**: Adopt a full-stack architecture using a high-quality Node.js Express server to expose Minimal-style APIs and proxy requests, combined with a modern React + Tailwind CSS client interface. 

## 2. Server-Side Framework
- **Decision**: Use TypeScript with Express. Express acts as our web server matching the REST API schema requested (`/api/hotels/search`, `/api/hotels/reserve`, `/api/hotels/reservation/:reference`).
- **Validation**: Strict validation rules for parameters and document types mapped server-side returning `400` and `422` error codes.

## 3. Extensible Provider Architecture
- **Decision**: Create an abstract `IHotelProvider` and register both `PremierStaysProvider` and `BudgetNestsProvider` in an array or service resolver. A third provider can be added simply by subclassing `IHotelProvider` and pushing it to the registered list without touching search orchestration logic.

## 4. UI Transition & Experience
- **Decision**: Use Tailwind for UI construction and standard typography choices. Use Framer Motion for graceful view changes and states (searching, listing, booking, completion).
