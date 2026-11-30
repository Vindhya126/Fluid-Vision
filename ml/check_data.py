
from pathlib import Path
import pandas as pd

# check_data.py is located directly inside ml/
ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "ml" / "data"

files = {
    "Training": "FluidVision_train_70_cleaned.csv",
    "Validation": "FluidVision_cleaned_validation.csv",
    "Test": "FluidVision_cleaned_test.csv",
}

for name, filename in files.items():
    path = DATA_DIR / filename

    print(f"\n{'=' * 15} {name} {'=' * 15}")

    if not path.exists():
        print(f"FILE NOT FOUND: {path}")
        continue

    df = pd.read_csv(path)

    print("File:", filename)
    print("Shape:", df.shape)
    print("Columns:", df.columns.tolist())
    print("Missing values:", df.isna().sum().sum())

    for target in ["quality_class", "quality_class_encoded"]:
        if target in df.columns:
            print(f"\n{target} distribution:")
            print(df[target].value_counts(dropna=False).to_dict())

print("\nData inspection completed.")
