# Reflections and Future Improvements

This document tracks thoughts, architectures, and what we would improve with additional time.

## 1. Architectural Integrity
- Replicating .NET Core Minimal APIs in Express with TypeScript allows correct execution on our target sandboxed containers while preserving the exact endpoints, normalization, stubs, and business logic.
- The provider abstraction design allows frictionless scalability. Any third provider can be added immediately.

## 2. If Given More Time
- **Integration Tests**: We could add full automation suite coverage parsing different browser resolutions.
- **Persistent DB**: Instead of in-memory maps for reservation lookup, wire up Google Cloud Spanner or Firebase Firestore to hold reservation records persistently.
- **Live APIs**: Integrate live developer accounts from hotel service providers (e.g., Amadeus or Sabre) for real-time room inventory querying.
