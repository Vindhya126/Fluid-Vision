"""Authentication service: user registration, login, and lookup."""
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token, hash_password, verify_password
from app.db.models import User
from app.schemas.auth import UserLogin, UserRegister


async def register_user(db: AsyncSession, user_data: UserRegister) -> User:
    """Register a new user. Raises ValueError if email already exists."""
    # Check if email already exists
    existing = await db.execute(select(User).where(User.email == user_data.email))
    if existing.scalar_one_or_none():
        raise ValueError("Email already registered.")

    # Create the user
    hashed_pw = hash_password(user_data.password)
    user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        hashed_password=hashed_pw,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def authenticate_user(db: AsyncSession, login_data: UserLogin) -> Optional[User]:
    """Authenticate a user by email and password. Returns User or None."""
    result = await db.execute(select(User).where(User.email == login_data.email))
    user = result.scalar_one_or_none()

    if not user:
        return None
    if not verify_password(login_data.password, user.hashed_password):
        return None

    return user


async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
    """Get a user by their ID."""
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_access_token_for_user(user: User) -> str:
    """Create a JWT access token for a user."""
    return create_access_token(
        data={"sub": str(user.id), "email": user.email, "full_name": user.full_name}
    )
