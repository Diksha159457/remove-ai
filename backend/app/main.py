from fastapi import FastAPI

from app.api.profiles import router as profiles_router
from app.api.missions import router as missions_router


app = FastAPI(
    title="RE:MOVE API",
    description="Adaptive AI-powered social fitness platform",
    version="0.2.0",
)

app.include_router(profiles_router)
app.include_router(missions_router)


@app.get("/")
async def root():
    return {
        "name": "RE:MOVE",
        "version": "0.2.0",
    }


@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "service": "remove-api",
    }
