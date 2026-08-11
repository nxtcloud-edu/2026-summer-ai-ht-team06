import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.api import recommendations, districts, metadata, simulation
from app.config import settings

app = FastAPI(
    title="세종생활핏 AI 맞춤형 생활권 최적화 플랫폼 API",
    description="다기준 의사결정(MCDM) 및 코사인 유사도 분석 기반 세종특별자치시 읍면동 생활권 맞춤 추천 API 서비스",
    version="1.0.0"
)

# CORS Middleware config
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API router inclusions
app.include_router(recommendations.router, prefix="/api/v1")
app.include_router(districts.router, prefix="/api/v1/districts")
app.include_router(metadata.router, prefix="/api/v1/metadata")
app.include_router(simulation.router, prefix="/api/v1/simulate")

# Frontend static files hosting
frontend_dist_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))

if os.path.exists(frontend_dist_path):
    # Mount assets folder
    assets_path = os.path.join(frontend_dist_path, "assets")
    if os.path.exists(assets_path):
        app.mount("/assets", StaticFiles(directory=assets_path), name="assets")
        
    @app.get("/{catchall:path}")
    def serve_frontend(catchall: str):
        # Ignore API request routing in catchall
        if catchall.startswith("api/") or catchall.startswith("docs") or catchall.startswith("openapi.json"):
            return {"error": "Not Found"}
        return FileResponse(os.path.join(frontend_dist_path, "index.html"))
else:
    @app.get("/")
    def read_root():
        return {
            "status": "healthy",
            "service": "Sejong LifeFit AI Platform API",
            "message": "Frontend build files not found. Run 'npm run build' inside frontend.",
            "version": "1.0.0"
        }

