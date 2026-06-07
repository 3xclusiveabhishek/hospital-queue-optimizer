from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import analytics, auth, hospitals, queue, resources, triage
from app.config import settings
from app.database import async_session, init_db
from app.services.seed import seed_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_db()
    if settings.seed_on_startup:
        async with async_session() as db:
            await seed_database(db)
    yield


app = FastAPI(
    title="Hospital Queue Optimizer API",
    version="1.0.0",
    lifespan=lifespan,
)

origins = ["*"] if settings.cors_origins == "*" else [o.strip() for o in settings.cors_origins.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(queue.router)
app.include_router(triage.router)
app.include_router(resources.router)
app.include_router(analytics.router)
app.include_router(hospitals.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
