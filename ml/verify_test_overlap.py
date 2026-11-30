
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "ml" / "data"

train = pd.read_csv(DATA / "FluidVision_train_70_cleaned.csv")
validation = pd.read_csv(DATA / "FluidVision_cleaned_validation.csv")
test = pd.read_csv(DATA / "FluidVision_test_original_scale.csv")

features = [
    "pH", "TDS", "EC", "Temperature", "Turbidity",
    "Dissolved Oxygen", "ORP", "Nitrate", "Residual Chlorine",
    "Alkalinity", "Dissolved CO2", "Chloride", "Hardness",
]
columns = features + ["quality_class"]

for name, df in [
    ("Training", train),
    ("Validation", validation),
    ("Test candidate", test),
]:
    print(f"\n{name}: {df.shape}")
    print("Missing values:", int(df[columns].isna().sum().sum()))
    print("Duplicate rows:", int(df[columns].duplicated().sum()))

def row_hashes(df):
    return set(
        pd.util.hash_pandas_object(df[columns], index=False).tolist()
    )

train_hashes = row_hashes(train)
validation_hashes = row_hashes(validation)
test_hashes = row_hashes(test)

print("\nExact record overlap:")
print("Test vs training:", len(test_hashes & train_hashes))
print("Test vs validation:", len(test_hashes & validation_hashes))
