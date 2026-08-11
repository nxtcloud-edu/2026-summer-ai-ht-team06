from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.models.schemas import DistrictDetailResponse, IndicatorMetadataSchema, ResidentReview
from app.data.repository import DataRepository

router = APIRouter()

def get_repository():
    return DataRepository()

@router.get("/districts", response_model=List[dict])
def list_districts(repo: DataRepository = Depends(get_repository)):
    districts = repo.get_districts()
    return [
        {
            "district_id": d["district_id"],
            "name": d["name"],
            "one_sentence_summary": d.get("one_sentence_summary", f"{d['name']} 생활권"),
            "data_status": d["data_status"]
        }
        for d in districts
    ]

@router.get("/districts/{district_id}", response_model=DistrictDetailResponse)
def get_district_detail(district_id: str, repo: DataRepository = Depends(get_repository)):
    dist = repo.get_district_by_id(district_id)
    if not dist:
        raise HTTPException(status_code=404, detail="District not found")
        
    reviews = [
        ResidentReview(user=rev["user"], text=rev["text"], rating=rev.get("rating", 5))
        for rev in dist.get("resident_reviews", [])
    ]
    
    return DistrictDetailResponse(
        district_id=dist["district_id"],
        name=dist["name"],
        one_sentence_summary=dist.get("one_sentence_summary", f"{dist['name']} 생활권"),
        metrics=dist["metrics"],
        percentiles={},
        raw_indicators=dist["raw_indicators"],
        real_estate=dist.get("real_estate", {}),
        transport=dist.get("transport", {}),
        infrastructure=dist.get("infrastructure", {}),
        demographics=dist.get("demographics", {}),
        safety=dist.get("safety", {}),
        future_development=dist.get("future_development", []),
        resident_rating=float(dist.get("resident_rating", 4.6)),
        resident_reviews=reviews,
        data_status=dist["data_status"],
        data_source_meta=repo.data_source_meta
    )

@router.get("/indicators/metadata", response_model=List[IndicatorMetadataSchema])
def get_indicators_metadata(repo: DataRepository = Depends(get_repository)):
    return repo.get_indicator_metadata()
