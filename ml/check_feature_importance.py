
from pathlib import Path
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "ml" / "data"

train = pd.read_csv(DATA_DIR / "FluidVision_train_70_cleaned.csv")

all_features = [
    "pH", "TDS", "EC", "Temperature", "Turbidity",
    "Dissolved Oxygen", "ORP", "Nitrate",
    "Residual Chlorine", "Alkalinity",
    "Dissolved CO2", "Chloride", "Hardness",
]

eight_features = all_features[:8]
target = "quality_class"

X = train[all_features].apply(pd.to_numeric, errors="coerce")
X = X.replace([float("inf"), float("-inf")], float("nan"))
y = train[target]

model = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("classifier", RandomForestClassifier(
        n_estimators=200,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )),
])

model.fit(X, y)

importance = pd.Series(
    model.named_steps["classifier"].feature_importances_,
    index=all_features,
).sort_values(ascending=False)

print("\nFeature importance using all 13 parameters:")
print(importance.round(4).to_string())

print("\nImportance of the first 8 parameters:")
print(importance[eight_features].sum().round(4))

print("\nImportance of the last 5 parameters:")
print(importance[all_features[8:]].sum().round(4))
