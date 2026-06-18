# SkyRoute HotelStay Discovery and Reservation Platform

A refactored, high-performance accommodation search and reservation platform consisting of a **.NET 8 Minimal API** backend and a **React + Vite** frontend. The platform queries and aggregates hotel inventory in parallel from decoupled provider stubs, applies strict traveler document validation, and returns normalized room availability.

---

## 🏛️ Project Directory Structure

```
hotel-stay/
├── HotelStay.sln              # Visual Studio Solution File
├── HotelStay.Api/             # C# .NET 8 Minimal API (Backend)
├── HotelStay.Tests/           # xUnit test project (Unit & Integration tests)
├── hotelstay-availability-ui/ # React + Tailwind CSS client (Frontend)
├── spec.md                    # System specs and endpoint contracts
├── prompts.md                 # AI prompts & architectural logs
└── reflection.md              # Reflections and future improvements log
```

---

## 🚀 Quick Start & Running Locally

Ensure you have [.NET 8 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/8.0) and [Node.js (v18+)](https://nodejs.org/) installed.

### 1. Run the Backend (.NET 8 Minimal API)

From the root directory, execute:
```bash
dotnet run --project HotelStay.Api/HotelStay.Api.csproj
```
Or navigate to the backend folder and run:
```bash
cd HotelStay.Api
dotnet run
```
The API compiles and listens locally on:
- **HTTP:** `http://localhost:5001` (Swagger is available at `http://localhost:5001/swagger`)
- **HTTPS:** `https://localhost:7001`

### 2. Run the Frontend (React + Vite)

Open a new terminal window, navigate to the frontend folder, install dependencies, and start the development server:
```bash
cd hotelstay-availability-ui
npm install
npm run dev
```
Wait! To bypass the mock server and run the front-end directly proxied to the .NET backend, run:
```bash
npx vite --port 3000
```
Open your browser to `http://localhost:3000/`.

---

## 🧪 Testing Guide

The solution contains full test suites for both backend and frontend layers.

### 1. Execute Backend Tests (xUnit)

From the root directory, run:
```bash
dotnet test
```
This runs the **15 xUnit tests** verifying provider normalization, cancellation policy mappings, document validators, and mock booking services.

### 2. Execute Frontend Tests (Vitest)

Navigate to the frontend folder and run the testing suite:
```bash
cd hotelstay-availability-ui
npm run test
```
This runs the **11 Vitest tests** verifying UI dates safety, clientside validation rules, and provider stubs.
