from fastapi import APIRouter, HTTPException, Depends
from app.models.schemas import RecommendRequest, RecommendResponse
from app.services.recommendation_engine import RecommendationEngine
from app.data.repository import DataRepository

router = APIRouter()

def get_repository():
    return DataRepository()

@router.post("/recommend", response_model=RecommendResponse)
def get_recommendations(
    req: RecommendRequest,
    repo: DataRepository = Depends(get_repository)
):
    try:
        districts = repo.get_districts()
        weights = req.weights
        
        response = RecommendationEngine.recommend(
            districts=districts,
            weights=weights,
            persona_name=req.persona,
            profile=req.user_profile
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
