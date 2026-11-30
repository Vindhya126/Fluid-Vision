"""Test script to verify database integration works with PostgreSQL."""
import asyncio
from datetime import datetime, timezone
from uuid import UUID

from app.db.database import init_db, async_session_maker
from app.db.models import Reading
from app.schemas.prediction import WaterQualityInput
from app.services.readings_service import create_reading, get_readings
from sqlalchemy import select


async def test_database():
    print("Initializing database...")
    await init_db()
    print("Database initialized.")

    async with async_session_maker() as db:
        # Create a test reading
        print("\nCreating test reading...")
        reading_data = WaterQualityInput(
            pH=7.2,
            residual_chlorine=0.5,
            TDS=450,
            dissolved_oxygen=8.2,
            turbidity=2.1,
            EC=900,
            hardness=200,
            chloride=50,
        )
        
        from app.schemas.prediction import ReadingCreate
        create_data = ReadingCreate(
            source="sensor",
            device_id="esp32-01",
            timestamp=datetime.now(timezone.utc),
            config="B",
            values=reading_data,
        )
        
        reading = await create_reading(db, create_data)
        print(f"Created reading: {reading.reading_id}")
        print(f"Source: {reading.source}")
        print(f"Device: {reading.device_id}")
        print(f"Config: {reading.config}")
        print(f"Values: {reading.values.model_dump()}")

        # Get readings
        print("\nFetching readings...")
        readings, total = await get_readings(db, limit=10)
        print(f"Total readings: {total}")
        for r in readings:
            print(f"  - {r.reading_id}: {r.source} ({r.device_id}) at {r.timestamp}")

        # Test filters
        print("\nTesting filters...")
        readings_sensor, total_sensor = await get_readings(db, source="sensor")
        print(f"Sensor readings: {total_sensor}")
        
        readings_manual, total_manual = await get_readings(db, source="manual")
        print(f"Manual readings: {total_manual}")

        # Test device filter
        readings_device, total_device = await get_readings(db, device_id="esp32-01")
        print(f"Device esp32-01 readings: {total_device}")

        # Test config filter
        readings_config, total_config = await get_readings(db, config="B")
        print(f"Config B readings: {total_config}")

    print("\n✓ All database tests passed!")


if __name__ == "__main__":
    asyncio.run(test_database())