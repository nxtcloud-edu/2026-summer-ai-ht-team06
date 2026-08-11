from fastapi import APIRouter, HTTPException
from typing import List
from app.models.schemas import IndicatorMetadataSchema
from app.data.repository import DataRepository

router = APIRouter()

@router.get("", response_model=List[IndicatorMetadataSchema])
def get_metadata():
    try:
        repo = DataRepository()
        metadata_list = repo.get_indicator_metadata()
        return [IndicatorMetadataSchema(**m) for m in metadata_list]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
