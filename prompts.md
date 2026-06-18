# AI Prompts & Architectural Decisions

This file tracks the prompts, workflow directives, and key architectural choices made during the refactoring and migration of the HotelStay Discovery and Reservation platform.

## 1. Refactoring Prompt

The core refactoring instruction was to migrate the mixed React and Express application into:
- A .NET 8 Minimal API project named **HotelStay.Api**.
- Keeping the existing React frontend project **hotelstay-availability-ui**.
- Implementing a comprehensive xUnit suite named **HotelStay.Tests**.
- Standardizing dates, document validations, cancellation policy normalizations, and endpoints.
- Updating documentation logs (`README.md`, `spec.md`, `prompts.md`, `reflection.md`).

## 2. Key Decisions & Rationales

### Frontend Framework Clarification
- **Observation:** The frontend project `hotelstay-availability-ui` was structured as a Vite + React application styled with Tailwind, rather than an Angular app.
- **Decision:** Proceeded with **Option A (React integration)**. We left the React application as-is and configured a Vite proxy server to route API endpoints (`/api/*`) directly to our new .NET 8 Minimal API, avoiding a costly rewrite while preserving design aesthetics.

### Alphanumeric Booking Reference Format
- **Decision:** Standardized booking reference codes to the `HS-XXXXXX` format (using 6 random uppercase alphanumeric characters). This matches the specification and ensures complete compatibility with the frontend retrieve panel.

### CORS & Proxy Settings
- **Decision:** Configured a global wildcard CORS policy on the .NET 8 Minimal API and set up a proxy rewrite rule under `vite.config.ts`. This allows frictionless frontend developer workflows on port `3000` while proxying `/api/*` traffic transparently to port `5001`.

### Unified Error Structure
- **Decision:** Customized Minimal API error payloads to serialize as `{ "error": "validation message" }` for `400` and `422` statuses. This aligns with the client-side fetch catch blocks.
