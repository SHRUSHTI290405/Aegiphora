from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.assistant import router as assistant_router

app = FastAPI(
    title="Aegiphora AI Service",
    version="1.0.0",
    description="GenAI reasoning and incident analytics for Aegiphora."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assistant_router)

