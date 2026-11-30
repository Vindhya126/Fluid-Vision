from pathlib import Path
import json
import warnings

import joblib
import numpy as np
import pandas as pd
import shap

# Suppress SHAP warnings
warnings.filterwarnings("ignore", category=UserWarning, module="shap")

# Project root: C:/Users/gupta/Downloads/Fluid-Vision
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

# Initialize SHAP explainer on the classifier (after imputer)
# The classifier is a HistGradientBoostingClassifier which supports TreeExplainer
classifier = MODEL.named_steps["classifier"]
EXPLAINER = shap.TreeExplainer(classifier)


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

    input_frame = pd.DataFrame([input_data], columns=FEATURES)

    # Get prediction from full pipeline
    prediction = str(MODEL.predict(input_frame)[0])

    # Get probabilities
    probabilities = None
    if hasattr(MODEL, "predict_proba"):
        raw_probabilities = MODEL.predict_proba(input_frame)[0]
        probabilities = {
            str(label): round(float(probability), 4)
            for label, probability in zip(MODEL.classes_, raw_probabilities)
        }

    # Get SHAP values for explainability
    # Transform input through imputer first (to match what classifier sees)
    input_transformed = MODEL.named_steps["imputer"].transform(input_frame)
    input_transformed = pd.DataFrame(input_transformed, columns=FEATURES)

    top_features = []
    shap_explanation = []
    try:
        shap_values = EXPLAINER.shap_values(input_transformed)

        # SHAP returns array of shape (n_samples, n_features, n_classes)
        if isinstance(shap_values, np.ndarray) and shap_values.ndim == 3:
            pred_idx = list(MODEL.classes_).index(prediction)
            sample_shap = shap_values[0, :, pred_idx]
        elif isinstance(shap_values, list):
            # Multi-class list format
            pred_idx = list(MODEL.classes_).index(prediction)
            sample_shap = shap_values[pred_idx][0]
        else:
            sample_shap = None

        if sample_shap is not None:
            # Build feature importance list with all features
            feature_importance = list(zip(FEATURES, sample_shap))
            feature_importance.sort(key=lambda x: abs(x[1]), reverse=True)

            # Top 3 features for backward compatibility
            top_features = [
                {"feature": feat, "shap_value": round(float(val), 4)}
                for feat, val in feature_importance[:3]
            ]

            # Calculate contribution percentages using absolute SHAP values
            abs_shap_values = [abs(float(val)) for _, val in feature_importance]
            total_abs_shap = sum(abs_shap_values)

            for i, (feat, val) in enumerate(feature_importance):
                shap_val = float(val)
                abs_shap = abs(shap_val)
                if total_abs_shap > 0:
                    contribution_pct = round((abs_shap / total_abs_shap) * 100, 2)
                else:
                    contribution_pct = 0.0

                # Get the original input value for this feature
                input_val = float(input_data.get(feat, 0.0))

                shap_explanation.append({
                    "feature": feat,
                    "input_value": round(input_val, 4),
                    "shap_value": round(shap_val, 4),
                    "contribution_percentage": contribution_pct,
                    "contribution_direction": "positive" if shap_val >= 0 else "negative",
                    "moves_towards_class": shap_val >= 0,
                })
    except Exception as e:
        # If SHAP fails, return empty lists
        print(f"SHAP computation failed: {e}")
        top_features = []
        shap_explanation = []

    return {
        "quality_class": prediction,
        "probabilities": probabilities or {},
        "top_features": top_features,
        "config": "B",
        "model_version": metadata.get("model_version", "config-b-8features-1.0.0"),
        "shap_explanation": shap_explanation,
    }