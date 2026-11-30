
from pathlib import Path
import json
import time

import joblib
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report,
    confusion_matrix,
)

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "ml" / "data"
ARTIFACT_DIR = ROOT / "ml" / "artifacts"

TEST_FILE = DATA_DIR / "FluidVision_test_original_scale.csv"

MODELS = [
    (
        "13-feature model",
        ARTIFACT_DIR / "config_a_model_v2.joblib",
        ARTIFACT_DIR / "config_a_metadata_v2.json",
    ),
    (
        "8-feature model",
        ARTIFACT_DIR / "config_b_model_8_features.joblib",
        ARTIFACT_DIR / "config_b_metadata_8_features.json",
    ),
]

if not TEST_FILE.exists():
    raise FileNotFoundError(f"Test file not found: {TEST_FILE}")

test = pd.read_csv(TEST_FILE)

if "quality_class" not in test.columns:
    raise ValueError("Test dataset is missing quality_class.")

if test["quality_class"].isna().any():
    raise ValueError("Test dataset contains missing labels.")

y_test = test["quality_class"]

print("Test dataset:", TEST_FILE.name)
print("Test rows:", len(test))
print("Test class distribution:")
print(y_test.value_counts().to_string())

for name, model_path, metadata_path in MODELS:
    print(f"\n{'=' * 55}")
    print(name)
    print("=" * 55)

    if not model_path.exists() or not metadata_path.exists():
        print("Model or metadata file is missing; skipping.")
        continue

    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    features = metadata["features"]
    missing = [col for col in features if col not in test.columns]

    if missing:
        print("Missing test features:", missing)
        continue

    model = joblib.load(model_path)
    X_test = test[features].apply(pd.to_numeric, errors="coerce")

    if X_test.isna().any().any():
        print("Invalid or missing feature values; skipping this model.")
        continue

    start = time.perf_counter()
    predictions = model.predict(X_test)
    elapsed = time.perf_counter() - start

    print(f"Accuracy: {accuracy_score(y_test, predictions):.4f}")
    print(
        "Macro F1:",
        f"{f1_score(y_test, predictions, average='macro', zero_division=0):.4f}",
    )
    print(f"Prediction time: {elapsed:.2f} seconds")

    print("\nClassification report:")
    print(
        classification_report(
            y_test,
            predictions,
            labels=["Safe", "Moderately Safe", "Unsafe"],
            zero_division=0,
        )
    )

    print("Confusion matrix (actual rows, predicted columns):")
    print(
        confusion_matrix(
            y_test,
            predictions,
            labels=["Safe", "Moderately Safe", "Unsafe"],
        )
    )

print("\nTest evaluation finished.")

