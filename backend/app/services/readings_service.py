import json
from datetime import datetime
from uuid import UUID

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Reading
from app.schemas.prediction import ReadingCreate, ReadingResponse


def reading_to_dict(reading: Reading) -> dict:
    """Convert SQLAlchemy Reading model to dict for Pydantic validation."""
    values = reading.values
    # asyncpg may return JSONB as a string; parse it back to a dict
    if isinstance(values, str):
        values = json.loads(values)
    return {
        "reading_id": reading.id,
        "source": reading.source,
        "device_id": reading.device_id,
        "timestamp": reading.timestamp,
        "config": reading.config,
        "values": values,
        "user_id": reading.user_id,
    }


async def create_reading(
    db: AsyncSession,
    reading_data: ReadingCreate,
    user_id: int | None = None,
) -> ReadingResponse:
    """Create a new water quality reading."""
    reading = Reading(
        source=reading_data.source,
        device_id=reading_data.device_id,
        timestamp=reading_data.timestamp,
        config=reading_data.config,
        values=reading_data.values.model_dump(),
        user_id=user_id,
    )
    db.add(reading)
    await db.commit()
    await db.refresh(reading)
    return ReadingResponse.model_validate(reading_to_dict(reading))


async def get_readings(
    db: AsyncSession,
    limit: int = 50,
    offset: int = 0,
    source: str | None = None,
    device_id: str | None = None,
    config: str | None = None,
    user_id: int | None = None,
) -> tuple[list[ReadingResponse], int]:
    """Get paginated reading history with optional filters, filtered by user_id if provided."""
    query = select(Reading).order_by(Reading.timestamp.desc())
    count_query = select(func.count(Reading.id))

    if user_id is not None:
        query = query.where(Reading.user_id == user_id)
        count_query = count_query.where(Reading.user_id == user_id)

    if source:
        query = query.where(Reading.source == source)
        count_query = count_query.where(Reading.source == source)
    if device_id:
        query = query.where(Reading.device_id == device_id)
        count_query = count_query.where(Reading.device_id == device_id)
    if config:
        query = query.where(Reading.config == config)
        count_query = count_query.where(Reading.config == config)

    query = query.limit(limit).offset(offset)

    result = await db.execute(query)
    readings = result.scalars().all()

    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0

    return [ReadingResponse.model_validate(reading_to_dict(r)) for r in readings], total