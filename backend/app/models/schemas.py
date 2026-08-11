from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any

class UserProfile(BaseModel):
    occupancy_type: str = Field(default="OWN", description="OWN(매매), JEONSE(전세), RENT(월세)")
    max_purchase_budget: float = Field(default=6.0, description="최대 매매 예산 (단위: 억원)")
    max_jeonse_budget: float = Field(default=3.5, description="최대 전세 보증금 (단위: 억원)")
    max_deposit: int = Field(default=3000, description="최대 월세 보증금 (단위: 만원)")
    max_monthly_rent: int = Field(default=70, description="최대 월세 (단위: 만원)")
    
    commute_destination: str = Field(default="정부세종청사", description="출퇴근 주요 목적지")
    commute_mode: str = Field(default="ANY", description="ANY, CAR, TRANSIT")
    max_commute_minutes: int = Field(default=30, description="목표 편도 통근시간(분)")
    is_commute_important: bool = Field(default=True, description="출퇴근 중요 여부")
    
    selected_priorities: List[str] = Field(default_factory=list, description="온보딩에서 사용자가 선택한 상위 우선순위 3가지")
    natural_language_prompt: Optional[str] = Field(default="", description="사용자가 입력한 AI 자연어 추가 요구사항")

class RecommendRequest(BaseModel):
    weights: Dict[str, float] = Field(..., description="16개 도메인별 중요도 가중치 (0.0 ~ 1.0)")
    persona: Optional[str] = Field(default=None, description="선택한 페르소나 (youth, family, senior 등)")
    user_profile: Optional[UserProfile] = Field(default_factory=UserProfile, description="사용자 예산 및 출퇴근/자연어 프로필")

class BudgetStatus(BaseModel):
    is_suitable: bool
    is_slightly_over: bool
    diff_amount_text: str
    status_text: str

class PersonaWarning(BaseModel):
    type: str
    title: str
    evidence: str
    text: str

class ResidentReview(BaseModel):
    user: str
    text: str
    rating: int

class DistrictRecommendation(BaseModel):
    district_id: str
    rank: int
    name: str
    match_score: int
    mcdm_score: float
    cosine_similarity: float
    one_sentence_summary: str
    description: Optional[str] = Field(default="")
    resident_rating: float = Field(default=4.5)
    resident_reviews: List[ResidentReview] = Field(default_factory=list)
    explanation: str
    grounded_reasons: List[str]
    persona_warnings: List[PersonaWarning]
    budget_status: Optional[BudgetStatus] = None
    real_estate: Optional[Dict[str, Any]] = None
    transport: Optional[Dict[str, Any]] = None
    infrastructure: Optional[Dict[str, Any]] = None
    demographics: Optional[Dict[str, Any]] = None
    safety: Optional[Dict[str, Any]] = None

class DistrictDetailResponse(BaseModel):
    district_id: str
    name: str
    one_sentence_summary: str
    metrics: Dict[str, float]
    percentiles: Optional[Dict[str, float]] = None
    raw_indicators: Dict[str, Any]
    real_estate: Dict[str, Any]
    transport: Dict[str, Any]
    infrastructure: Dict[str, Any]
    demographics: Dict[str, Any]
    safety: Dict[str, Any]
    future_development: List[Dict[str, Any]]
    resident_rating: float = Field(default=4.5)
    resident_reviews: List[ResidentReview] = Field(default_factory=list)
    data_status: str
    data_source_meta: Dict[str, str]

class IndicatorMetadataSchema(BaseModel):
    indicator_id: str
    indicator_name: str
    domain: str
    source: str
    source_url: str
    reference_year: int
    unit: str
    higher_is_better: bool
    updated_at: str
    description: str
    data_status: str

class RecommendResponse(BaseModel):
    total_count: int
    suitable_recommendations: List[DistrictRecommendation]
    slightly_over_budget_recommendations: List[DistrictRecommendation]
    all_recommendations: List[DistrictRecommendation]
    user_profile_summary: Dict[str, Any]

class SimulateRequest(BaseModel):
    district_id: str
    target_domain: str
    improvement_pct: float

class SimulateResponse(BaseModel):
    district_id: str
    name: str
    target_domain: str
    original_score: float
    simulated_score: float
    change_score: float
