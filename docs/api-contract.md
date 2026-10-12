## 1. Health Check

**Method:** GET

**Endpoint:** `/api/v1/health`

**Purpose:** Check whether the backend API is reachable.

**Success Response:**

```json
{
  "status": "ok"
}
```

**Important:** This confirms API availability only. It does not confirm that the ML model or physical sensors are ready.


## 2. Water Quality Prediction

**Method:** POST

**Endpoint:** `/api/v1/predict`

**Purpose:** Send water sample measurements to the backend for classification using the trained ML model.

**Config A Request Example:**

```json
{
  "config": "A",
  "pH": 7.2,
  "TDS": 450,
  "EC": 900,
  "Temperature": 25.0,
  "Turbidity": 2.1
}
```

**Illustrative Success Response:**

```json
{
  "quality_class": "Safe",
  "probabilities": {
    "Safe": 0.82,
    "Moderately Safe": 0.14,
    "Unsafe": 0.04
  },
  "top_features": [],
  "config": "A",
  "model_version": "A_model_version"
}
```

**Possible classifications:**
- Safe
- Moderately Safe
- Unsafe

**Rules:**
- The values above are examples, not a real prediction.
- The backend must return results from the actual trained model.
- If explainability is not implemented, `top_features` must be an empty array.
- Initially, only Config A is supported.
- Config B and Config C remain planned until their compatible models are available.


## 3. Save a Water Reading

**Method:** POST

**Endpoint:** `/api/v1/readings`

**Purpose:** Store a manual reading or a real sensor reading for future history and comparison features.

**Proposed Request Example:**

```json
{
  "source": "sensor",
  "device_id": "esp32-01",
  "timestamp": "2026-10-12T09:00:00+05:30",
  "config": "A",
  "values": {
    "pH": 7.2,
    "TDS": 450,
    "EC": 900,
    "Temperature": 25.0,
    "Turbidity": 2.1
  }
}
```

**Proposed Success Response:**

```json
{
  "reading_id": "server-generated-id",
  "status": "stored"
}
```

**Rules:**
- The schema is proposed and must be confirmed by the backend and hardware members.
- Use `source: "manual"` for manually entered readings.
- Use `source: "sensor"` only for actual hardware readings.
- The backend should generate a unique reading ID.
- Saving a reading does not automatically trigger a prediction unless the team explicitly agrees to that behavior.


## 4. Get Reading History

**Method:** GET

**Endpoint:** `/api/v1/readings`

**Purpose:** Retrieve previously saved readings for the dashboard, history page, and future comparison features.

**Recommended record fields:**
- `reading_id`
- `source`
- `device_id`
- `timestamp`
- `config`
- `values`

**Response schema:** To be confirmed by the backend member before the frontend depends on it.


## 5. Error Handling

**Proposed Error Response:**

```json
{
  "detail": "Human-readable error message"
}
```

**Planned HTTP status codes:**
- `200` — Request succeeded.
- `400` — Bad request.
- `422` — Validation error.
- `500` — Server error.

The frontend should display understandable error messages and preserve entered values where possible.

The hardware member should log failed requests and use limited retries for temporary errors.

The backend member must confirm the exact status-code behavior during implementation.
