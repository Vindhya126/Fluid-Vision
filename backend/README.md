# FluidVision Backend

**Role:** Backend + ML Integration  
**Technology:** FastAPI + Python

## Shared Contract

Main API contract: `docs/api-contract.md`

## Endpoints to implement

1. `GET /api/v1/health`
2. `POST /api/v1/predict`
3. `POST /api/v1/readings`
4. `GET /api/v1/readings`

## Responsibilities

1. Implement request validation and API response schemas.
2. Implement Config A prediction using the real trained model.
3. Return `quality_class`, `probabilities`, `top_features`, `config` and `model_version` according to the contract.
4. Keep `top_features` empty until explainability is genuinely implemented.
5. Store readings and return their unique `reading_id`.
6. Implement reading history.
7. Return readable errors using the agreed error format.
8. Do not fabricate predictions or sensor readings.
9. Keep Config B/C unavailable until their compatible models and validation are ready.

## ML folder

Training, evaluation, model documentation and model artifacts belong in `ml/`. The backend will load or call the finalized model through its prediction service.

The `/readings` request and response schema must be confirmed with the team before hardware integration.