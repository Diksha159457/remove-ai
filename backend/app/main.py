from fastapi import FastAPI

app = FastAPI(
    title="RE:MOVE API",
    description="Adaptive AI-powered social fitness platform",
    version="0.1.0",
)

@app.get("/")
async def root():
    return {
        "name": "RE:MOVE",
        "version": "0.1.0"
    }

@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "service": "remove-api"
    }
