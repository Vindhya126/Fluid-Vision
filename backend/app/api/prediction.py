from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.db.database import get_db
from app.db.models import User
from app.schemas.prediction import (
    WaterQualityInput,
    WaterQualityPrediction,
    HealthResponse,
    ErrorResponse,
    ReadingCreate,
    ReadingResponse,
    ReadingListResponse,
)
from app.services.prediction_service import predict_water_quality
from app.services.readings_service import create_reading, get_readings

router = APIRouter(prefix="/api/v1", tags=["Water Quality"])


@router.get("/health", response_model=HealthResponse, responses={500: {"model": ErrorResponse}})
async def health_check():
    """Health check endpoint matching api-contract.md"""
    return HealthResponse(status="ok")


@router.post(
    "/predict",
    response_model=WaterQualityPrediction,
    responses={422: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
)
async def predict_water_quality_endpoint(data: WaterQualityInput):
    """Water quality prediction endpoint matching api-contract.md"""
    try:
        values = data.to_model_features()
        return predict_water_quality(values)

    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Water quality prediction failed.",
        ) from exc


@router.post(
    "/readings",
    response_model=ReadingResponse,
    status_code=201,
    responses={422: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
)
async def create_reading_endpoint(
    reading: ReadingCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Save a water quality reading for the authenticated user."""
    try:
        return await create_reading(db, reading, user_id=current_user.id)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Failed to save reading.",
        ) from exc


@router.get(
    "/readings",
    response_model=ReadingListResponse,
    responses={500: {"model": ErrorResponse}},
)
async def get_readings_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = Query(50, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    source: str | None = Query(None, pattern="^(manual|sensor)$"),
    device_id: str | None = None,
    config: str | None = Query(None, pattern="^[ABC]$"),
):
    """Get reading history for the authenticated user."""
    try:
        readings, total = await get_readings(
            db,
            limit=limit,
            offset=offset,
            source=source,
            device_id=device_id,
            config=config,
            user_id=current_user.id,
        )
        return ReadingListResponse(readings=readings, total=total, limit=limit, offset=offset)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve readings.",
        ) from exc