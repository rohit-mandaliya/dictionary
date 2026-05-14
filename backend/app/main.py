from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from app.database import test_connection
from app.routes.words import router as words_router

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="A dictionary pronunciation system API with word lookup and audio support.",
    docs_url="/docs",
    redoc_url="/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)

app.include_router(words_router)

@app.get("/", tags=["Root"])
async def root():
    return {
        "message": f"Welcome to {settings.APP_NAME} API",
        "version": settings.APP_VERSION,
        "endpoints": {
            "search_word": "/api/words/search",
            "get_all_words": "/api/words/",
            "get_word": "/api/words/{word_id}",
            "delete_word": "/api/words/{word_id}",
            "search_history": "/api/words/history/all",
            "suggestions": "/api/words/suggestions"
        },
        "status": "running",
        "documentation":{
            "swagger": "/docs",
            "redoc": "/redoc"
        }
    }

@app.get("/health", tags=["Health"])
async def health_check():
    db_status = "Connected" if test_connection() else "Failed"
    return {
        "status": "healthy" if db_status == "Connected" else "unhealthy",
        "database": db_status,
        "message": "Service is running"
    }