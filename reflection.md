# Reflections and Future Improvements

This document tracks lessons learned, architectural strengths of this migration, and prospective features if given additional time.

## 1. Migrated Architecture Strengths

- **Parallel Async Calls:** The C# `SearchService.cs` fetches rooms from all registered `IHotelProvider` providers asynchronously using `Task.WhenAll`, maintaining high-performance retrieval and sub-second responses.
- **Provider Decoupling:** Adding a new provider is straightforward: implement the `IHotelProvider` interface, handle data structures within the class, and register it in the dependency injection container (`Program.cs`). The search and booking services work without editing orchestration routes.
- **Robust Model Mapping:** We updated all C# DTOs (`HotelRoom`, `ReservationRequest`, `ReservationResponse`) to serialize into camelCase formats, matching the React UI models.

## 2. Future Improvements (If Given More Time)

- **Persistent Databases:** Currently, reservations are saved in an in-memory dictionary. We would integrate a persistent relational database (such as SQLite for local runs or PostgreSQL/SQL Server for production environments) via Entity Framework Core.
- **CI/CD Integration:** Set up GitHub Actions or GitLab CI/CD pipelines to build the solution, execute Vitest, and run xUnit tests on every code push.
- **Third Provider Integration:** Fully integrate and expose the `BoutiqueCollection` provider results (which are already normalized in the .NET layer) in the frontend UI search views and form dropdowns.
- **Resilience and Circuit Breaking:** Implement library policies (like Polly in C#) for calls to external provider stubs, ensuring that if a provider experiences latency or crashes, it fails gracefully without blocking other provider queries.
