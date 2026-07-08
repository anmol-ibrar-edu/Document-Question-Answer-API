import os
from fastapi import Header, HTTPException


async def verify_api_key(x_api_key: str = Header(...)):
    """Validate the X-API-Key header against the APP_API_KEY env var."""
    expected = os.getenv("APP_API_KEY")
    if not expected:
        raise HTTPException(status_code=500, detail="Server API key not configured.")
    if x_api_key != expected:
        raise HTTPException(status_code=401, detail="Invalid API key.")