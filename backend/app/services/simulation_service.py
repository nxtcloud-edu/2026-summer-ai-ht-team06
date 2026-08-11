from typing import Dict, Any
from app.data.repository import DataRepository
from app.services.recommendation_engine import RecommendationEngine

class SimulationService:
    @staticmethod
    def simulate_policy_impact(
        district_id: str, 
        target_domain: str, 
        improvement_pct: float
    ) -> Dict[str, Any]:
        # 1. Fetch raw data using repo
        repo = DataRepository()
        
        # Calculate original scores (with no modifications)
        original_districts = repo.get_districts()
        target_orig = next((d for d in original_districts if d["district_id"] == district_id), None)
        
        if not target_orig:
            raise ValueError(f"District {district_id} not found")
            
        # Equal weights to calculate overall "종합 정주환경 점수" (Default fallback weights = 0.5 each)
        default_weights = {dom: 0.5 for dom in repo.domain_labels.keys()}
        
        # Original score calculation via calculate_mcdm_score
        orig_sc = RecommendationEngine.calculate_mcdm_score(default_weights, target_orig["metrics"])
        orig_final = round(orig_sc * 100, 1)
        
        # 2. Simulate modification
        # Convert improvement_pct (e.g. +20%) to a domain offset.
        offset_decimal = improvement_pct / 100.0
        
        custom_modifications = {
            district_id: {
                target_domain: offset_decimal
            }
        }
        
        # Fetch recalculated metrics with modification applied
        simulated_districts = repo.get_districts(custom_modifications)
        target_sim = next((d for d in simulated_districts if d["district_id"] == district_id), None)
        
        # Simulated score calculation
        sim_sc = RecommendationEngine.calculate_mcdm_score(default_weights, target_sim["metrics"])
        sim_final = round(sim_sc * 100, 1)
        
        return {
            "district_id": district_id,
            "name": target_orig["name"],
            "target_domain": target_domain,
            "original_score": orig_final,
            "simulated_score": sim_final,
            "change_score": round(sim_final - orig_final, 1)
        }
