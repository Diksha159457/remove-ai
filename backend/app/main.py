import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.api.profiles import router as profiles_router
from app.api.missions import router as missions_router
from app.api.workouts import router as workouts_router
from app.api.squads import router as squads_router


logging.basicConfig(level=logging.INFO)

settings = get_settings()

app = FastAPI(
    title="RE:MOVE API",
    description="Adaptive AI-powered social fitness platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(profiles_router)
app.include_router(missions_router)
app.include_router(workouts_router)
app.include_router(squads_router)


@app.get("/")
async def root():
    return {
        "name": "RE:MOVE",
        "version": "1.0.0",
    }


@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "service": "remove-api",
    }
