# SkyRoute HotelStay Selection and Reservation System

A full-stack, responsive, high-performance accommodation selection and reservation engine built for the skyRoute platforms. This system aggregates, normalizes, and filters room availability across multiple provider stubs simultaneously while enforcing strict client and server-side travel document verification.

---

## 🚀 Quick Start / Development Setup

This application is built in **TypeScript** using **React + Tailwind CSS** for the user interface, and an **Express server** as the backend service layer handling API routes and serving public static files.

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Server
Boot up the full-stack server on port `3000` executing hot-reloading for the React client:
```bash
npm run dev
```

### 3. Run unit tests
Runs our fully descriptive testing suite checking normalizers, document validaters, and parameters verification:
```bash
npm run test
```

### 4. Build for Production Compilation
Generates compiled Vite assets and bundles the Express server using esbuild inside `/dist`:
```bash
npm run build
```

### 5. Start Production Server
```bash
npm run start
```

---

## 🏛️ Extensible and Scalable Architecture

This application employs a highly decoupled **Hotel Provider Abstraction Model** to satisfy scalability rules.

```
                  ┌─────────────────────────────────────┐
                  │          GET /api/hotels/search     │
                  └──────────────────┬──────────────────┘
                                     │
                    Promise.all Parallel Async Query
                                     │
             ┌───────────────────────┼───────────────────────┐
             ▼                       ▼                       ▼
   ┌───────────────────┐   ┌───────────────────┐   ┌───────────────────┐
   │ PremierStays      │   │ BudgetNests       │   │ EcoStops          │
   │ (PascalCase raw)  │   │ (snake_case raw)  │   │ (camelCase raw)   │
   └─────────┬─────────┘   └─────────┬─────────┘   └─────────┬─────────┘
             │                       │                       │
      Normalize & Map         Normalize & Map         Normalize & Map
             └───────────────────────┼───────────────────────┘
                                     ▼
                  ┌─────────────────────────────────────┐
                  │    Unified, Normalized room list    │
                  └─────────────────────────────────────┘
```

- Each provider implements the `IHotelProvider` interface.
- Normalization mapping logic is contained within each class capsule, decoupling raw provider endpoints shapes.
- Search orchestration queries all providers using `Promise.all` asynchronously in parallel, optimizing fetch request times.
- Adding a **fourth or fifth provider** simply requires instantiating the class and adding it to the `providers` array in `server.ts` without editing search routing or frontend presentation components.

---

## 📑 Core Specifications & Business Rules Checked

### 1. Service Providers Formats
- **PremierStays** is full-detail, returns raw data in **PascalCase** fields, and returns standard cancellation policies ("FreeCancellation" / "NonRefundable").
- **BudgetNests** is low-detail, returns raw data in **snake_case** fields, and returns dynamic availability tags. Rooms flagged `available: false` are filtered out.
- **EcoStops** (third provider) is eco-focused, returns raw data in **camelCase** fields, expressing green indicators.

### 2. Document and Country Validation Rules
- **Domestic Countries** (`london`, `manchester`): Let guests provide either a `NationalID` or `Passport`.
- **International Countries** (`paris`, `delhi`, `new york`): Mandatorily require a `Passport` document. Selecting National ID fails immediately under both frontend validator panels and backend status codes (422 Unprocessable Entity).

---

## 🧪 Unit Tests List (Vitest)
A suite of **11 verified unit tests** is fully implemented inside `src/hotelstay.test.ts` verifying:
1. **Normalization checks**: Parsing PascalCase and snake_case attributes.
2. **Availability filter validation**: Excluding inactive stubs.
3. **Location identification validation**: Rejecting invalid IDs under overseas locations while accepting them under local stays.
4. **Dates safety validation**: Handling formatting errors and ensuring check-out is after check-in.
