from pydantic import BaseModel, Field, field_validator
from pydantic.config import ConfigDict
from typing import Annotated
from datetime import datetime
from uuid import UUID


class WaterQualityInput(BaseModel):
    """Input schema matching Config B (8 features) from api-contract.md"""
    pH: Annotated[float, Field(..., gt=0, le=14, description="pH level (0-14)")]
    residual_chlorine: Annotated[float, Field(..., ge=0, description="Residual chlorine (mg/L)")]
    TDS: Annotated[float, Field(..., ge=0, description="Total Dissolved Solids (ppm)")]
    dissolved_oxygen: Annotated[float, Field(..., ge=0, description="Dissolved oxygen (mg/L)")]
    turbidity: Annotated[float, Field(..., ge=0, description="Turbidity (NTU)")]
    EC: Annotated[float, Field(..., ge=0, description="Electrical Conductivity (µS/cm)")]
    hardness: Annotated[float, Field(..., ge=0, description="Hardness (mg/L as CaCO3)")]
    chloride: Annotated[float, Field(..., ge=0, description="Chloride (mg/L)")]

    @field_validator("pH", "residual_chlorine", "TDS", "dissolved_oxygen", "turbidity", "EC", "hardness", "chloride", mode="before")
    @classmethod
    def validate_finite(cls, v):
        if isinstance(v, float) and (v != v or v == float("inf") or v == float("-inf")):
            raise ValueError("Value must be a finite number")
        return v

    def to_model_features(self) -> dict:
        """Convert API field names to model training feature names."""
        return {
            "pH": self.pH,
            "Residual Chlorine": self.residual_chlorine,
            "TDS": self.TDS,
            "Dissolved Oxygen": self.dissolved_oxygen,
            "Turbidity": self.turbidity,
            "EC": self.EC,
            "Hardness": self.hardness,
            "Chloride": self.chloride,
        }


class SHAPFeature(BaseModel):
    feature: str
    shap_value: float


class SHAPFeatureExplanation(BaseModel):
    """Complete SHAP explanation for a single feature, including contribution percentage and direction."""
    feature: str
    input_value: float
    shap_value: float
    contribution_percentage: float
    contribution_direction: str  # "positive" or "negative"
    moves_towards_class: bool


class WaterQualityPrediction(BaseModel):
    """Response schema matching api-contract.md"""
    model_config = ConfigDict(protected_namespaces=())
    
    quality_class: str
    probabilities: dict[str, float]
    top_features: list[SHAPFeature]
    config: str
    model_version: str
    shap_explanation: list[SHAPFeatureExplanation] = []


class ReadingCreate(BaseModel):
    source: Annotated[str, Field(pattern="^(manual|sensor)$")]
    device_id: str | None = None
    timestamp: datetime
    config: Annotated[str, Field(pattern="^[ABC]$")]
    values: WaterQualityInput


class ReadingResponse(BaseModel):
    reading_id: UUID
    source: str
    device_id: str | None
    timestamp: datetime
    config: str
    values: WaterQualityInput
    user_id: int | None = None


class ReadingListResponse(BaseModel):
    readings: list[ReadingResponse]
    total: int
    limit: int
    offset: int


class HealthResponse(BaseModel):
    status: str = "ok"


class ErrorResponse(BaseModel):
    detail: str