from pathlib import Path
from datetime import datetime, timezone
import json

import joblib
import numpy as np
import pandas as pd
import sklearn

from sklearn.ensemble import (
    RandomForestClassifier,
    HistGradientBoostingClassifier,
)
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report,
)
from sklearn.pipeline import Pipeline
from sklearn.utils.class_weight import compute_sample_weight

from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier


# --------------------------------------------------
# 1. Paths and configuration
# --------------------------------------------------

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "ml" / "data"
ARTIFACT_DIR = ROOT / "ml" / "artifacts"

TRAIN_FILE = DATA_DIR / "FluidVision_train_70_cleaned.csv"
VALIDATION_FILE = DATA_DIR / "FluidVision_cleaned_validation.csv"


FEATURES = [
    "pH",
    "Residual Chlorine",
    "TDS",
    "Dissolved Oxygen",
    "Turbidity",
    "EC",
    "Hardness",
    "Chloride",
]


TARGET = "quality_class"
RANDOM_STATE = 42


# --------------------------------------------------
# 2. Load and validate data
# --------------------------------------------------

def load_dataset(path):
    if not path.exists():
        raise FileNotFoundError(f"Dataset not found: {path}")

    df = pd.read_csv(path)

    required = FEATURES + [TARGET]
    missing = [col for col in required if col not in df.columns]

    if missing:
        raise ValueError(
            f"{path.name} is missing required columns: {missing}"
        )

    X = df[FEATURES].copy()
    y = df[TARGET].copy()

    if y.isna().any():
        raise ValueError(f"Missing target labels in {path.name}")

    for col in FEATURES:
        X[col] = pd.to_numeric(X[col], errors="coerce")

    X = X.replace([np.inf, -np.inf], np.nan)

    if X.isna().all(axis=0).any():
        bad = X.columns[X.isna().all()].tolist()
        raise ValueError(f"Entirely invalid feature columns: {bad}")

    return X, y


X_train, y_train = load_dataset(TRAIN_FILE)
X_val, y_val = load_dataset(VALIDATION_FILE)

if set(y_train.unique()) != set(y_val.unique()):
    raise ValueError(
        "Training and validation datasets have different class labels."
    )

print("Training rows:", len(X_train))
print("Validation rows:", len(X_val))
print("Number of input features:", len(FEATURES))
print("Features:", FEATURES)
print("\nTraining class distribution:")
print(y_train.value_counts())


# --------------------------------------------------
# 3. Define candidate models
# --------------------------------------------------

models = {
    "Random Forest": RandomForestClassifier(
        n_estimators=300,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=RANDOM_STATE,
        n_jobs=-1,
    ),

    "Hist Gradient Boosting": HistGradientBoostingClassifier(
        max_iter=200,
        learning_rate=0.1,
        max_leaf_nodes=31,
        random_state=RANDOM_STATE,
    ),

    "LightGBM": LGBMClassifier(
        n_estimators=400,
        learning_rate=0.05,
        num_leaves=31,
        class_weight="balanced",
        random_state=RANDOM_STATE,
        n_jobs=-1,
        verbosity=-1,
    ),

    "CatBoost": CatBoostClassifier(
        iterations=400,
        depth=8,
        learning_rate=0.05,
        loss_function="MultiClass",
        auto_class_weights="Balanced",
        random_seed=RANDOM_STATE,
        verbose=False,
        allow_writing_files=False,
        thread_count=-1,
    ),
}


# --------------------------------------------------
# 4. Train and compare on validation data
# --------------------------------------------------

results = []
fitted_models = {}

for name, classifier in models.items():
    print(f"\nTraining: {name}")

    try:
        model = Pipeline([
            ("imputer", SimpleImputer(strategy="median")),
            ("classifier", classifier),
        ])

        if name == "Hist Gradient Boosting":
            weights = compute_sample_weight(
                class_weight="balanced",
                y=y_train,
            )
            model.fit(
                X_train,
                y_train,
                classifier__sample_weight=weights,
            )
        else:
            model.fit(X_train, y_train)

        predictions = model.predict(X_val)

        accuracy = accuracy_score(y_val, predictions)
        macro_f1 = f1_score(
            y_val,
            predictions,
            average="macro",
            zero_division=0,
        )

        report = classification_report(
            y_val,
            predictions,
            output_dict=True,
            zero_division=0,
        )

        unsafe_recall = report.get("Unsafe", {}).get("recall", 0.0)

        results.append({
            "model": name,
            "accuracy": accuracy,
            "macro_f1": macro_f1,
            "unsafe_recall": unsafe_recall,
        })

        fitted_models[name] = model

        print(f"Accuracy:      {accuracy:.4f}")
        print(f"Macro F1:      {macro_f1:.4f}")
        print(f"Unsafe recall: {unsafe_recall:.4f}")

    except Exception as exc:
        print(f"Model failed: {name}: {exc}")


# --------------------------------------------------
# 5. Select and save the best 8-feature model
# --------------------------------------------------

if not results:
    raise RuntimeError("No candidate model trained successfully.")

# Prioritize macro F1, then Unsafe recall, then accuracy.
results.sort(
    key=lambda item: (
        item["macro_f1"],
        item["unsafe_recall"],
        item["accuracy"],
    ),
    reverse=True,
)

results_df = pd.DataFrame(results)

print("\n===== 8-Feature Validation Comparison =====")
print(results_df.to_string(index=False))

best_name = results[0]["model"]
best_model = fitted_models[best_name]

ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

model_path = ARTIFACT_DIR / "config_b_model_8_features.joblib"
metadata_path = ARTIFACT_DIR / "config_b_metadata_8_features.json"
metrics_path = ARTIFACT_DIR / "config_b_validation_metrics_8_features.csv"

joblib.dump(best_model, model_path)
results_df.to_csv(metrics_path, index=False)

metadata = {
    "config": "B",
    "input_feature_count": len(FEATURES),
    "model_name": best_name,
    "model_version": "config-b-8features-1.0.0",
    "features": FEATURES,
    "target": TARGET,
    "selection_metric": "macro_f1",
    "validation_accuracy": results[0]["accuracy"],
    "validation_macro_f1": results[0]["macro_f1"],
    "validation_unsafe_recall": results[0]["unsafe_recall"],
    "training_rows": len(X_train),
    "validation_rows": len(X_val),
    "scikit_learn_version": sklearn.__version__,
    "created_at_utc": datetime.now(timezone.utc).isoformat(),
    "test_evaluation_completed": False,
}

metadata_path.write_text(
    json.dumps(metadata, indent=2),
    encoding="utf-8",
)

print("\n===== Selected 8-Feature Model =====")
print("Name:", best_name)
print("Version:", metadata["model_version"])
print("Saved model:", model_path)
print("Saved metadata:", metadata_path)
print("Saved metrics:", metrics_path)
print("\nValidation is complete. Final test evaluation is still pending.")
