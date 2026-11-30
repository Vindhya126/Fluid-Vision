# Fluid Vision — Model Card

## 1. Model Purpose

Predict water quality classes from water-quality parameters.
The model outputs Safe, Moderately Safe, or Unsafe.
Predictions are not a substitute for laboratory testing.

## 2. Dataset

- Training dataset: FluidVision_train_70_cleaned.csv
- Training rows: 70,000
- Validation dataset: FluidVision_cleaned_validation.csv
- Validation rows: 14,250
- Test dataset: FluidVision_test_original_scale.csv
- Test rows: 15,000
- Target column: quality_class
- Classes: Safe, Moderately Safe, Unsafe

## 3. Model Configurations

### Config A — 13 Features

Uses all 13 water-quality parameters:
pH, TDS, EC, Temperature, Turbidity, Dissolved Oxygen,
ORP, Nitrate, Residual Chlorine, Alkalinity, Dissolved CO2,
Chloride, Hardness.

- Model version: config-a-2.0.0
- Test accuracy: 99.33%
- Test macro F1: 99.28%
- Unsafe samples missed: 12 out of 2,914

### Config B — 8 Features

Uses:
pH, Residual Chlorine, TDS, Dissolved Oxygen, Turbidity,
EC, Hardness, Chloride.

- Model version: config-b-8features-1.0.0
- Test accuracy: 92.96%
- Test macro F1: 92.21%
- Unsafe samples missed: 497 out of 2,914

## 4. Evaluation

Both models were evaluated on the 15,000-row test dataset.
The test evaluation script reports accuracy, macro F1,
per-class precision/recall/F1, and confusion matrices.

## 5. Limitations

- Results measure agreement with dataset labels, not guaranteed real-world safety.
- Dataset provenance and label-generation rules require documentation.
- Config B has lower Unsafe recall than Config A.
- Laboratory testing is required to establish drinking-water safety.

## 6. Reproducibility

Training and evaluation scripts are maintained in ml/src.
Saved model artifacts and metadata are maintained in ml/artifacts.
