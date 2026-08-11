import pytest
from app.services.recommendation_engine import RecommendationEngine
from app.data.repository import DataRepository
from app.models.schemas import UserProfile

def test_equal_weights():
    weights = {dom: 0.5 for dom in DataRepository().domain_labels.keys()}
    districts = DataRepository().get_districts()
    response = RecommendationEngine.recommend(districts=districts, weights=weights)
    
    assert response.total_count == len(districts)
    assert len(response.all_recommendations) == len(districts)
    assert response.all_recommendations[0].rank == 1
    assert response.all_recommendations[0].match_score > 0

def test_single_active_weight():
    weights = {dom: 0.0 for dom in DataRepository().domain_labels.keys()}
    weights["transport"] = 1.0
    districts = DataRepository().get_districts()
    response = RecommendationEngine.recommend(districts=districts, weights=weights)
    
    assert len(response.all_recommendations) == len(districts)

def test_zero_weights_fallback():
    weights = {dom: 0.0 for dom in DataRepository().domain_labels.keys()}
    districts = DataRepository().get_districts()
    response = RecommendationEngine.recommend(districts=districts, weights=weights)
    
    assert len(response.all_recommendations) == len(districts)

def test_budget_hard_filter():
    weights = {dom: 0.5 for dom in DataRepository().domain_labels.keys()}
    districts = DataRepository().get_districts()
    
    profile = UserProfile(occupancy_type="OWN", max_purchase_budget=5.0)
    response = RecommendationEngine.recommend(districts=districts, weights=weights, profile=profile)
    
    for rec in response.suitable_recommendations:
        price = rec.real_estate.get("avg_sale_price", 0.0) if isinstance(rec.real_estate, dict) else getattr(rec.real_estate, "avg_sale_price", 0.0)
        assert price <= 5.0

def test_cosine_zero_vector_protection():
    u_vec = {dom: 0.0 for dom in DataRepository().domain_labels.keys()}
    d_vec = {dom: 80.0 for dom in DataRepository().domain_labels.keys()}
    similarity = RecommendationEngine.calculate_cosine_similarity(u_vec, d_vec)
    assert similarity == 0.0
