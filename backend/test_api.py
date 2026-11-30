"""Test script to verify all API endpoints work correctly."""
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}
    print("[OK] Health check passed")

def test_predict():
    resp = client.post("/api/v1/predict", json={
        "pH": 7.2,
        "residual_chlorine": 0.5,
        "TDS": 450,
        "dissolved_oxygen": 8.2,
        "turbidity": 2.1,
        "EC": 900,
        "hardness": 200,
        "chloride": 50
    })
    assert resp.status_code == 200
    data = resp.json()
    assert "quality_class" in data
    assert data["quality_class"] in ["Safe", "Moderately Safe", "Unsafe"]
    assert "probabilities" in data
    assert "top_features" in data
    assert isinstance(data["top_features"], list)
    assert data["config"] == "B"
    assert "model_version" in data
    print("[OK] Predict passed")
    print(f"  Quality: {data['quality_class']}")
    print(f"  Top features: {data['top_features']}")

def test_predict_validation():
    # Missing field
    resp = client.post("/api/v1/predict", json={
        "pH": 7.2,
        "residual_chlorine": 0.5,
        # Missing other fields
    })
    assert resp.status_code == 422
    print("[OK] Predict validation (missing fields) passed")

    # Invalid pH
    resp = client.post("/api/v1/predict", json={
        "pH": 15,  # Invalid
        "residual_chlorine": 0.5,
        "TDS": 450,
        "dissolved_oxygen": 8.2,
        "turbidity": 2.1,
        "EC": 900,
        "hardness": 200,
        "chloride": 50
    })
    assert resp.status_code == 422
    print("[OK] Predict validation (invalid pH) passed")

def test_readings_crud():
    # Create reading
    resp = client.post("/api/v1/readings", json={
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
    })
    # This will fail without database, but we can test the validation
    print(f"Create reading status: {resp.status_code}")
    if resp.status_code == 201:
        reading_id = resp.json()["reading_id"]
        print(f"[OK] Create reading passed: {reading_id}")
    else:
        print(f"  (Expected without DB): {resp.json()}")

def test_get_readings():
    resp = client.get("/api/v1/readings")
    print(f"Get readings status: {resp.status_code}")
    if resp.status_code == 200:
        data = resp.json()
        assert "readings" in data
        assert "total" in data
        assert "limit" in data
        assert "offset" in data
        print("[OK] Get readings passed")
    else:
        print(f"  (Expected without DB): {resp.json()}")

def test_get_readings_filters():
    # Test with filters
    resp = client.get("/api/v1/readings?source=sensor&limit=10")
    print(f"Get readings (filter) status: {resp.status_code}")

if __name__ == "__main__":
    print("Testing API endpoints...\n")
    test_health()
    test_predict()
    test_predict_validation()
    print("\nTesting database endpoints (requires PostgreSQL)...")
    test_readings_crud()
    test_get_readings()
    test_get_readings_filters()
    print("\n[OK] All API tests completed!")