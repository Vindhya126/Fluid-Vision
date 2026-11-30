
from app.services.prediction_service import predict_water_quality

sample_input = {
    "pH": 7.2,
    "Residual Chlorine": 0.4,
    "TDS": 450,
    "Dissolved Oxygen": 6.5,
    "Turbidity": 2.0,
    "EC": 900,
    "Hardness": 180,
    "Chloride": 120,
}

try:
    result = predict_water_quality(sample_input)
    print("\nPrediction successful!")
    print(result)
except Exception as error:
    print(f"\nPrediction failed: {error}")
    raise
