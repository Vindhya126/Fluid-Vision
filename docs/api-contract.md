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

**Config B Request Example:**

```json
{
  "config": "B",
  "pH": 7.2,
  "residual_chlorine": 0.5,
  "TDS": 450,
  "dissolved_oxygen": 8.2,
  "turbidity": 2.1,
  "EC": 900,
  "hardness": 200,
  "chloride": 50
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
  "top_features": [
    {"feature": "pH", "shap_value": 0.15},
    {"feature": "TDS", "shap_value": -0.08},
    {"feature": "EC", "shap_value": 0.05}
  ],
  "config": "B",
  "model_version": "config-b-8features-1.0.0"
}
```

**Possible classifications:**
- Safe
- Moderately Safe
- Unsafe

**Rules:**
- The values above are examples, not a real prediction.
- The backend must return results from the actual trained model.
- `top_features` contains the top 3 features by absolute SHAP value with their SHAP values.
- Initially, only Config B is supported.
- Config A and Config C remain planned until their compatible models are available.


## 3. Save a Water Reading

**Method:** POST

**Endpoint:** `/api/v1/readings`

**Purpose:** Store a manual reading or a real sensor reading for future history and comparison features.

**Request Example:**

```json
{
  "source": "sensor",
  "device_id": "esp32-01",
  "timestamp": "2026-10-12T09:00:00+05:30",
  "config": "B",
  "values": {
    "pH": 7.2,
    "residual_chlorine": 0.5,
    "TDS": 450,
    "dissolved_oxygen": 8.2,
    "turbidity": 2.1,
    "EC": 900,
    "hardness": 200,
    "chloride": 50
  }
}
```

**Success Response:**

```json
{
  "reading_id": "server-generated-uuid",
  "status": "stored"
}
```

**Rules:**
- Use `source: "manual"` for manually entered readings.
- Use `source: "sensor"` only for actual hardware readings.
- The backend should generate a unique reading ID (UUID).
- Saving a reading does not automatically trigger a prediction unless the team explicitly agrees to that behavior.


## 4. Get Reading History

**Method:** GET

**Endpoint:** `/api/v1/readings`

**Query Parameters:**
- `limit` (optional, default: 50, max: 1000)
- `offset` (optional, default: 0)
- `source` (optional, filter by "manual" or "sensor")
- `device_id` (optional, filter by device)
- `config` (optional, filter by config)

**Purpose:** Retrieve previously saved readings for the dashboard, history page, and future comparison features.

**Response Schema:**

```json
{
  "readings": [
    {
      "reading_id": "uuid",
      "source": "sensor",
      "device_id": "esp32-01",
      "timestamp": "2026-10-12T09:00:00+05:30",
      "config": "B",
      "values": {
        "pH": 7.2,
        "residual_chlorine": 0.5,
        "TDS": 450,
        "dissolved_oxygen": 8.2,
        "turbidity": 2.1,
        "EC": 900,
        "hardness": 200,
        "chloride": 50
      }
    }
  ],
  "total": 1,
  "limit": 50,
  "offset": 0
}
```


## 5. Error Handling

**Error Response:**

```json
{
  "detail": "Human-readable error message"
}
```

**HTTP Status Codes:**
- `200` — Request succeeded.
- `400` — Bad request.
- `422` — Validation error.
- `500` — Server error.

The frontend should display understandable error messages and preserve entered values where possible.

The hardware member should log failed requests and use limited retries for temporary errors.

The backend member must confirm the exact status-code behavior during implementation.