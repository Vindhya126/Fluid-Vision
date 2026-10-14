
from pydantic import BaseModel, Field


class WaterQualityInput(BaseModel):
    pH: float = Field(..., gt=0, le=14)
    residual_chlorine: float = Field(..., ge=0)
    TDS: float = Field(..., ge=0)
    dissolved_oxygen: float = Field(..., ge=0)
    turbidity: float = Field(..., ge=0)
    EC: float = Field(..., ge=0)
    hardness: float = Field(..., ge=0)
    chloride: float = Field(..., ge=0)


class WaterQualityPrediction(BaseModel):
    predicted_quality: str
    model_name: str
    model_version: str
    input_features: dict[str, float]
    class_probabilities: dict[str, float] | None
    disclaimer: str
