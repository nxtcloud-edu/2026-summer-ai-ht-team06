import pytest
import httpx
from app.main import app

@pytest.mark.anyio
async def test_post_recommend_endpoint_success():
    payload = {
        "weights": {
            "medical": 0.5, "childcare": 0.5, "education": 0.5, "jobs": 0.5,
            "housing": 0.5, "transport": 0.5, "convenience": 0.5, "culture": 0.5,
            "elderly": 0.5, "youth": 0.5, "family": 0.5, "digital": 0.5,
            "safety": 0.5, "public_service": 0.5, "demographic": 0.5, "floating_pop": 0.5
        },
        "persona": None,
        "user_profile": {
            "occupancy_type": "OWN",
            "max_purchase_budget": 6.0,
            "commute_destination": "정부세종청사",
            "commute_mode": "ANY",
            "max_commute_minutes": 30
        }
    }
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/v1/recommend", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "all_recommendations" in data
        assert len(data["all_recommendations"]) == 15
