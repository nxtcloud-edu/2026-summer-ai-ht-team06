import pytest
from app.services.simulation_service import SimulationService

def test_simulate_policy_impact_success():
    res = SimulationService.simulate_policy_impact(
        district_id="naseong",
        target_domain="transport",
        improvement_pct=20.0
    )
    assert res["district_id"] == "naseong"
    assert res["name"] == "나성동"
    assert res["simulated_score"] >= res["original_score"]
    assert res["change_score"] >= 0.0

def test_simulate_policy_impact_invalid_district():
    with pytest.raises(ValueError):
        SimulationService.simulate_policy_impact(
            district_id="non_existent",
            target_domain="transport",
            improvement_pct=10.0
        )
