
from pathlib import Path
import pandas as pd

candidates = {
    "Project test": Path("ml/data/FluidVision_cleaned_test.csv"),
    "Downloads test": (
        Path.home()
        / "Downloads"
        / "FluidVision_test_15.csv"
    ),
}

features = [
    "pH", "TDS", "EC", "Temperature", "Turbidity",
    "Dissolved Oxygen", "ORP", "Nitrate", "Residual Chlorine",
    "Alkalinity", "Dissolved CO2", "Chloride", "Hardness",
]

for name, path in candidates.items():
    print(f"\n{'=' * 15} {name} {'=' * 15}")
    print("Path:", path.resolve())

    if not path.exists():
        print("FILE NOT FOUND")
        continue

    df = pd.read_csv(path)
    print("Shape:", df.shape)
    print("Columns:", df.columns.tolist())

    if all(col in df.columns for col in features):
        stats = df[features].describe().loc[["mean", "std", "min", "max"]]
        print(stats.round(3).to_string())
    else:
        print("Feature columns differ; inspect the names above.")

print("\nComparison complete.")
