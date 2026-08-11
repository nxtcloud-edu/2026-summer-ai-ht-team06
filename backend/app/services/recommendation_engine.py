import math
from typing import Dict, List, Any, Optional
from app.models.schemas import RecommendResponse, UserProfile
from app.services.explanation_service import ExplanationService

COMMUTE_DESTINATION_MAP = {
    "대전역": {"daepyeong": 99, "jiphyeon": 96, "boram": 94, "sodam": 92, "bangok": 90, "naseong": 78, "saerom": 75, "dodam": 65, "eojin": 68, "goun": 55, "areum": 58, "haemil": 55},
    "오송역": {"haemil": 99, "dodam": 95, "areum": 92, "eojin": 90, "goun": 88, "jongchon": 82, "saerom": 78, "dajeong": 78, "naseong": 75, "boram": 65, "sodam": 60, "bangok": 58, "jiphyeon": 58, "daepyeong": 55},
    "정부세종청사": {"eojin": 99, "jongchon": 96, "dodam": 94, "dajeong": 93, "naseong": 92, "saerom": 90, "areum": 88, "hansol": 82, "goun": 78, "haemil": 82, "boram": 72, "sodam": 70, "bangok": 68, "jiphyeon": 65},
    "국책연구단지": {"bangok": 99, "jiphyeon": 97, "sodam": 95, "boram": 92, "daepyeong": 88, "naseong": 78, "eojin": 75, "saerom": 72, "dodam": 68},
    "세종테크노밸리": {"jiphyeon": 99, "bangok": 97, "sodam": 93, "boram": 88, "daepyeong": 85, "naseong": 76, "eojin": 72, "saerom": 70},
    "대전 둔산": {"daepyeong": 98, "boram": 94, "sodam": 92, "jiphyeon": 92, "bangok": 90, "naseong": 82, "hansol": 80, "saerom": 78, "dodam": 68, "eojin": 70}
}

class RecommendationEngine:
    @classmethod
    def calculate_cosine_similarity(cls, weights: Dict[str, float], metrics: Dict[str, float]) -> float:
        dot_product = 0.0
        norm_w = 0.0
        norm_m = 0.0

        for key, w in weights.items():
            if w <= 0.01:
                continue
            m_val = metrics.get(key, 50.0) / 100.0
            dot_product += (w ** 2.0) * m_val
            norm_w += (w ** 2.0) ** 2
            norm_m += m_val * m_val

        if norm_w == 0.0 or norm_m == 0.0:
            return 0.0

        similarity = dot_product / (math.sqrt(norm_w) * math.sqrt(norm_m))
        return max(0.0, min(1.0, similarity))

    @classmethod
    def calculate_mcdm_score(cls, weights: Dict[str, float], metrics: Dict[str, float], profile: Optional[UserProfile] = None, district_id: str = "") -> float:
        total_weight = 0.0
        weighted_sum = 0.0

        adjusted_metrics = dict(metrics)
        if profile and profile.commute_destination:
            for key_dest, score_map in COMMUTE_DESTINATION_MAP.items():
                if key_dest in profile.commute_destination and district_id in score_map:
                    adjusted_metrics["transport"] = score_map[district_id]
                    break

        # Amplify highest active weights so slider changes invert rank order dramatically
        max_w = max(weights.values()) if weights else 1.0

        for k, w in weights.items():
            if w <= 0.01:
                continue
            # Cubic weight scaling for sharp responsiveness
            power_w = w ** 2.5
            if max_w > 0 and w >= max_w * 0.8:
                power_w *= 2.0 # Give extra weight to top priorities

            m_val = adjusted_metrics.get(k, 50.0) / 100.0
            weighted_sum += power_w * m_val
            total_weight += power_w

        if total_weight == 0:
            return 0.5

        return weighted_sum / total_weight

    @classmethod
    def recommend(
        cls,
        districts: List[Dict[str, Any]],
        weights: Dict[str, float],
        persona_name: Optional[str] = None,
        profile: Optional[UserProfile] = None
    ) -> RecommendResponse:
        user_prof = profile if profile else UserProfile()
        scored = []

        for d in districts:
            m = d["metrics"]
            d_id = d["district_id"]
            cos_sim = cls.calculate_cosine_similarity(weights, m)
            mcdm_sc = cls.calculate_mcdm_score(weights, m, profile=user_prof, district_id=d_id)

            # Hybrid score (80% MCDM + 20% Cosine for maximum dynamic responsiveness)
            hybrid_score = (cos_sim * 0.2) + (mcdm_sc * 0.8)

            # Penalty for hard budget constraint overflow
            re_data = d.get("real_estate", {})
            if user_prof.occupancy_type == "OWN" and user_prof.max_purchase_budget > 0:
                sale_p = re_data.get("avg_sale_price", 0.0)
                if sale_p > user_prof.max_purchase_budget + 0.01:
                    over_diff = sale_p - user_prof.max_purchase_budget
                    hybrid_score = max(0.1, hybrid_score - min(0.40, over_diff * 0.10))

            scored.append({
                **d,
                "similarity_pct": round(cos_sim * 100, 1),
                "mcdm_score": round(mcdm_sc * 100, 1),
                "match_score": round(hybrid_score * 100, 1)
            })

        scored.sort(key=lambda x: x["match_score"], reverse=True)

        # Enrich and generate complete response
        return ExplanationService.generate_explanations(scored, weights, districts, user_prof)
