
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "ml" / "data"

files = {
    "Training": DATA / "FluidVision_train_70_cleaned.csv",
    "Validation": DATA / "FluidVision_cleaned_validation.csv",
    "Test candidate": DATA / "FluidVision_test_original_scale.csv",
}

features = [
    "pH", "TDS", "EC", "Temperature", "Turbidity",
    "Dissolved Oxygen", "ORP", "Nitrate", "Residual Chlorine",
    "Alkalinity", "Dissolved CO2", "Chloride", "Hardness",
]

for name, path in files.items():
    df = pd.read_csv(path)
    print(f"\n{'=' * 20} {name} {'=' * 20}")
    print(df[features].describe().loc[["min", "50%", "max"]].rename(index={"50%": "median"}).round(3))
    print("\nClass counts:")
    print(df["quality_class"].value_counts().to_string())
