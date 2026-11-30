# FluidVision Frontend

**Role:** Frontend Developer  
**Technology:** React + TypeScript

## Shared Contract

Main API contract: `docs/api-contract.md`

## Endpoints to use

- `GET /api/v1/health` — backend connection check
- `POST /api/v1/predict` — submit water sample and display the real prediction
- `POST /api/v1/readings` — save a reading, after confirming the proposed schema
- `GET /api/v1/readings` — fetch saved reading history

## Responsibilities

1. Build landing page, dashboard, manual sample form, results, history and comparison UI.
2. Keep API request and response types in `src/api/types.ts`.
3. Keep API calls in `src/api/client.ts`.
4. Use the exact field names and response formats from `docs/api-contract.md`.
5. Show loading, validation and connection errors properly.
6. Do not invent predictions or SHAP values.
7. Keep Config B and C unavailable until backend models support them.

Do not create new API endpoints or rename fields without team agreement.
