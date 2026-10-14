
from fastapi import APIRouter, HTTPException

from app.schemas.prediction import (
    WaterQualityInput,
    WaterQualityPrediction,
)
from app.services.prediction_service import predict_water_quality

router = APIRouter(prefix="/predict", tags=["Water Quality Prediction"])


@router.post("", response_model=WaterQualityPrediction)
def predict_water_quality_endpoint(data: WaterQualityInput):
    try:
        # Convert API field names to the exact names used during training.
        values = {
            "pH": data.pH,
            "Residual Chlorine": data.residual_chlorine,
            "TDS": data.TDS,
            "Dissolved Oxygen": data.dissolved_oxygen,
            "Turbidity": data.turbidity,
            "EC": data.EC,
            "Hardness": data.hardness,
            "Chloride": data.chloride,
        }

        return predict_water_quality(values)

    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Water quality prediction failed.",
        ) from exc
