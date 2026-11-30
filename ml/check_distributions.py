
from pathlib import Path
import pandas as pd

# Find the project's data folder
ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "ml" / "data"

files = [
    "FluidVision_train_70_cleaned.csv",
    "FluidVision_cleaned_validation.csv",
]

features = [
    "pH", "TDS", "EC", "Temperature", "Turbidity",
    "Dissolved Oxygen", "ORP", "Nitrate",
    "Residual Chlorine", "Alkalinity",
    "Dissolved CO2", "Chloride", "Hardness",
]

for filename in files:
    path = DATA_DIR / filename

    print(f"\n{'=' * 60}")
    print(f"DATASET: {filename}")
    print("=" * 60)

    if not path.exists():
        print(f"ERROR: File not found: {path}")
        continue

    df = pd.read_csv(path)

    print("Shape:", df.shape)

    missing_columns = [
        col for col in features + ["quality_class"]
        if col not in df.columns
    ]

    if missing_columns:
        print("Missing columns:", missing_columns)
        continue

    print("\nFeature statistics:")
    print(
        df[features]
        .describe()
        .loc[["mean", "std", "min", "max"]]
        .round(3)
        .to_string()
    )

    print("\nClass distribution (counts):")
    print(df["quality_class"].value_counts().to_string())

    print("\nClass distribution (proportions):")
    print(
        df["quality_class"]
        .value_counts(normalize=True)
        .round(4)
        .to_string()
    )

    print("\nMissing values:")
    print(df[features + ["quality_class"]].isna().sum().to_string())
