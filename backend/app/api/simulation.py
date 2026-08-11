from fastapi import APIRouter, HTTPException
from app.models.schemas import SimulateRequest, SimulateResponse
from app.services.simulation_service import SimulationService

router = APIRouter()

@router.post("", response_model=SimulateResponse)
@router.post("/", response_model=SimulateResponse)
def simulate_policy(payload: SimulateRequest):
    try:
        result = SimulationService.simulate_policy_impact(
            district_id=payload.district_id,
            target_domain=payload.target_domain,
            improvement_pct=payload.improvement_pct
        )
        return SimulateResponse(
            district_id=result["district_id"],
            name=result["name"],
            target_domain=result["target_domain"],
            original_score=result["original_score"],
            simulated_score=result["simulated_score"],
            change_score=result["change_score"]
        )
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"시뮬레이션 처리 중 오류가 발생했습니다: {str(e)}")
