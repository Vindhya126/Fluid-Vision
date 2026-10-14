
from pathlib import Path
import json

import joblib
import pandas as pd


# Project root: V:/Fluid-Vision
PROJECT_ROOT = Path(__file__).resolve().parents[3]
ARTIFACT_DIR = PROJECT_ROOT / "ml" / "artifacts"

MODEL_PATH = ARTIFACT_DIR / "config_b_model_8_features.joblib"
METADATA_PATH = ARTIFACT_DIR / "config_b_metadata_8_features.json"

# Load the exact feature order used during training.
if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

if not METADATA_PATH.exists():
    raise FileNotFoundError(f"Metadata file not found: {METADATA_PATH}")

with METADATA_PATH.open("r", encoding="utf-8") as file:
    metadata = json.load(file)

FEATURES = metadata["features"]
TARGET = metadata.get("target", "quality_class")
MODEL = joblib.load(MODEL_PATH)


def predict_water_quality(values: dict) -> dict:
    """Predict water quality from the eight trained input parameters."""

    missing = [feature for feature in FEATURES if feature not in values]
    if missing:
        raise ValueError(f"Missing input parameters: {missing}")

    input_data = {}

    for feature in FEATURES:
        try:
            value = float(values[feature])
        except (TypeError, ValueError):
            raise ValueError(f"{feature} must be a valid number.")

        if not pd.notna(value) or value in (float("inf"), float("-inf")):
            raise ValueError(f"{feature} must be a finite number.")

        input_data[feature] = value

    # The classifier predicts from learned patterns; it does not
    # search for an exact matching dataset row.
    input_frame = pd.DataFrame([input_data], columns=FEATURES)
    prediction = str(MODEL.predict(input_frame)[0])

    probabilities = None
    if hasattr(MODEL, "predict_proba"):
        raw_probabilities = MODEL.predict_proba(input_frame)[0]
        probabilities = {
            str(label): round(float(probability), 4)
            for label, probability in zip(MODEL.classes_, raw_probabilities)
        }

    return {
        "predicted_quality": prediction,
        "model_name": metadata.get("model_name", "Unknown"),
        "model_version": metadata.get("model_version", "Unknown"),
        "input_features": input_data,
        "class_probabilities": probabilities,
        "disclaimer": (
            "This is an ML prediction based on the training data, "
            "not a laboratory certification of drinking-water safety."
        ),
    }
