
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "ml" / "data"

files = {
    "Training": "FluidVision_train_70_cleaned.csv",
    "Validation": "FluidVision_cleaned_validation.csv",
    "Test": "FluidVision_cleaned_test.csv",
}

features = [
    "pH", "TDS", "EC", "Temperature", "Turbidity",
    "Dissolved Oxygen", "ORP", "Nitrate", "Residual Chlorine",
    "Alkalinity", "Dissolved CO2", "Chloride", "Hardness",
]

for name, filename in files.items():
    df = pd.read_csv(DATA_DIR / filename)

    print(f"\n===== {name} =====")
    print(df[features].describe().loc[["mean", "std", "min", "max"]].round(3).to_string())
