# FluidVision Hardware Integration

**Role:** Hardware and Sensor Integration  
**Target:** ESP32 + supported water-quality sensors

## Shared Contract

Main API contract: `docs/api-contract.md`

## Endpoint

`POST /api/v1/readings`

## Responsibilities

1. Read actual sensor values and perform calibration and validity checks.
2. Prepare the agreed JSON payload with `source`, `device_id`, `timestamp`, `config` and `values`.
3. Send readings to the backend using the agreed API URL.
4. Log upload errors and use limited retries for temporary failures.
5. Never replace failed or unavailable sensor values with zero.
6. Keep sensor units consistent with the model's expected input units.
7. Confirm the reading payload schema with the frontend and backend members before firmware integration.

## Important

- The proposed `/readings` payload is not final until the team agrees.
- The ESP32 must use the backend computer's reachable LAN IP or hostname, not its own `localhost`.
- Saving a reading does not automatically run a prediction unless the team agrees to add that behavior.
- Only real hardware data should be identified as `source: "sensor"`.