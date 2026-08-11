from typing import Dict, Any, List, Optional
from app.models.schemas import UserProfile, BudgetStatus, PersonaWarning, DistrictRecommendation, RecommendResponse, ResidentReview

class ExplanationService:
    @staticmethod
    def evaluate_budget(real_estate: Dict[str, Any], user_profile: UserProfile) -> BudgetStatus:
        return evaluate_budget(real_estate, user_profile)

    @staticmethod
    def generate_persona_warnings(district_data: Dict[str, Any], user_profile: UserProfile) -> List[PersonaWarning]:
        return generate_persona_warnings(district_data, user_profile)

    @staticmethod
    def generate_grounded_explanations(district_data: Dict[str, Any], weights: Dict[str, float], user_profile: UserProfile) -> List[str]:
        return generate_grounded_explanations(district_data, weights, user_profile)

    @staticmethod
    def generate_explanations(
        scored_districts: List[Dict[str, Any]],
        weights: Dict[str, float],
        all_districts_raw: List[Dict[str, Any]],
        profile: Optional[UserProfile] = None
    ) -> RecommendResponse:
        user_prof = profile if profile else UserProfile()
        
        all_recs: List[DistrictRecommendation] = []
        suitable_recs: List[DistrictRecommendation] = []
        slightly_over_recs: List[DistrictRecommendation] = []

        for rank_idx, item in enumerate(scored_districts, start=1):
            re_info = item.get("real_estate", {})
            b_status = evaluate_budget(re_info, user_prof)
            p_warnings = generate_persona_warnings(item, user_prof)
            reasons = generate_grounded_explanations(item, weights, user_prof)
            one_line_expl = reasons[0] if reasons else f"{item['name']} 생활권은 요구 조건에 적합합니다."

            reviews = [
                ResidentReview(user=rev["user"], text=rev["text"], rating=rev.get("rating", 5))
                for rev in item.get("resident_reviews", [])
            ]

            rec = DistrictRecommendation(
                district_id=item["district_id"],
                rank=rank_idx,
                name=item["name"],
                match_score=int(item.get("match_score", 85)),
                mcdm_score=float(item.get("mcdm_score", 0.85)),
                cosine_similarity=float(item.get("similarity_pct", 85.0)),
                one_sentence_summary=item.get("one_sentence_summary", f"{item['name']} 생활권"),
                description=one_line_expl,
                resident_rating=float(item.get("resident_rating", 4.6)),
                resident_reviews=reviews,
                explanation=one_line_expl,
                grounded_reasons=reasons,
                persona_warnings=p_warnings,
                budget_status=b_status,
                real_estate=re_info,
                transport=item.get("transport", {}),
                infrastructure=item.get("infrastructure", {}),
                demographics=item.get("demographics", {}),
                safety=item.get("safety", {})
            )

            all_recs.append(rec)
            if b_status.is_suitable:
                suitable_recs.append(rec)
            elif b_status.is_slightly_over:
                slightly_over_recs.append(rec)

        return RecommendResponse(
            total_count=len(all_recs),
            suitable_recommendations=suitable_recs,
            slightly_over_budget_recommendations=slightly_over_recs,
            all_recommendations=all_recs,
            user_profile_summary={
                "occupancy_type": user_prof.occupancy_type,
                "max_purchase_budget": user_prof.max_purchase_budget,
                "commute_destination": user_prof.commuteDestination if hasattr(user_prof, 'commuteDestination') else getattr(user_prof, 'commute_destination', '정부세종청사'),
                "natural_language_prompt": user_prof.natural_language_prompt
            }
        )

def evaluate_budget(real_estate: Dict[str, Any], user_profile: UserProfile) -> BudgetStatus:
    if not real_estate:
        return BudgetStatus(
            is_suitable=True,
            is_slightly_over=False,
            diff_amount_text="시세 정보 준비중",
            status_text="정보 준비중"
        )

    occ = user_profile.occupancy_type.upper()
    is_suitable = True
    is_slightly_over = False
    diff_text = ""
    status_text = ""

    if occ == "OWN":
        max_b = user_profile.max_purchase_budget  # 억원
        avg_price = real_estate.get("avg_sale_price", 6.0)
        
        if avg_price <= max_b:
            is_suitable = True
            diff = max_b - avg_price
            if diff < 0.01:
                diff_text = "예산에 딱 맞음"
            else:
                diff_text = f"예산 안쪽 · 약 {int(round(diff * 10000)):,}만원 여유"
            status_text = "예산 충족"
        elif avg_price <= max_b * 1.10:
            is_suitable = False
            is_slightly_over = True
            over = avg_price - max_b
            pct = round((over / max_b) * 100, 1)
            diff_text = f"예산 초과 · 약 {int(round(over * 10000)):,}만원 높음 (+{pct}%)"
            status_text = "예산 +10% 이내"
        else:
            is_suitable = False
            is_slightly_over = False
            over = avg_price - max_b
            diff_text = f"예산 대폭 초과 (+{int(round(over * 10000)):,}만원)"
            status_text = "예산 초과"

    elif occ == "JEONSE":
        max_b = user_profile.max_jeonse_budget  # 억원
        avg_price = real_estate.get("avg_jeonse_price", 3.5)
        
        if avg_price <= max_b:
            is_suitable = True
            diff = max_b - avg_price
            diff_text = f"전세 예산 안쪽 · 약 {int(round(diff * 10000)):,}만원 여유"
            status_text = "전세 예산 충족"
        elif avg_price <= max_b * 1.10:
            is_suitable = False
            is_slightly_over = True
            over = avg_price - max_b
            diff_text = f"전세 예산 약간 초과 (+{int(round(over * 10000)):,}만원)"
            status_text = "전세 +10% 이내"
        else:
            is_suitable = False
            is_slightly_over = False
            diff_text = "전세 예산 대폭 초과"
            status_text = "전세 예산 초과"

    else:  # RENT
        max_dep = user_profile.max_deposit  # 만원
        max_rent = user_profile.max_monthly_rent  # 만원
        avg_dep = real_estate.get("avg_monthly_deposit", 3000)
        avg_rent = real_estate.get("avg_monthly_rent", 80)

        if avg_dep <= max_dep and avg_rent <= max_rent:
            is_suitable = True
            diff_text = f"월세 예산 안쪽 ({avg_dep}/{avg_rent}만원)"
            status_text = "월세 예산 충족"
        elif avg_rent <= max_rent * 1.15:
            is_suitable = False
            is_slightly_over = True
            diff_text = f"월세 약간 초과 ({avg_dep}/{avg_rent}만원)"
            status_text = "월세 +15% 이내"
        else:
            is_suitable = False
            is_slightly_over = False
            diff_text = f"월세 예산 초과 ({avg_dep}/{avg_rent}만원)"
            status_text = "월세 예산 초과"

    return BudgetStatus(
        is_suitable=is_suitable,
        is_slightly_over=is_slightly_over,
        diff_amount_text=diff_text,
        status_text=status_text
    )

def generate_persona_warnings(district_data: Dict[str, Any], user_profile: UserProfile) -> List[PersonaWarning]:
    warnings = []
    demo = district_data.get("demographics", {})
    trans = district_data.get("transport", {})

    y_ratio = demo.get("youth_2030_ratio", 20.0)
    if y_ratio < 16.0:
        warnings.append(PersonaWarning(
            type="YOUTH_POPULATION_LOW",
            title="청년 상권 및 커뮤니티 희소",
            evidence=f"2030 인구비율 {y_ratio}% (세종 하위권)",
            text="청년 및 1인가구 비중이 적어 청년 타깃 상권이나 동모임 인프라가 상대적으로 제한적일 수 있습니다."
        ))

    brt_walk = trans.get("brt_walking_minutes", 5)
    if brt_walk > 10:
        warnings.append(PersonaWarning(
            type="BRT_ACCESS_FAR",
            title="BRT 정류장 도보 접근성 주의",
            evidence=f"BRT 도보 {brt_walk}분 ({trans.get('brt_distance_meters', 800)}m)",
            text="가장 가까운 BRT 정류장까지 도보로 10분 이상 소요되므로 대중교통 이용 시 마을버스 환승이 필요합니다."
        ))

    ratio = demo.get("weekend_weekday_ratio", 0.85)
    if ratio < 0.75:
        warnings.append(PersonaWarning(
            type="WEEKEND_BEDTOWN",
            title="주말 상권 영업 제한 가능성",
            evidence=f"주말 유동인구 평일 대비 {int(ratio*100)}%",
            text="평일 정부청사/공공기관 업무 위주 지역으로 주말에는 주변 식당 및 상점 운영이 제한될 수 있습니다."
        ))

    return warnings[:3]

def generate_grounded_explanations(district_data: Dict[str, Any], weights: Dict[str, float], user_profile: UserProfile) -> List[str]:
    reasons = []
    name = district_data["name"]
    infra = district_data.get("infrastructure", {})
    trans = district_data.get("transport", {})
    prompt = user_profile.natural_language_prompt or ""

    if prompt:
        if "소아과" in prompt and infra.get("pediatric_clinics", 0) >= 3:
            reasons.append(f"요청하신 소아과가 반경 1.5km 내 {infra.get('pediatric_clinics')}개소 밀집되어 있습니다.")
        if "공원" in prompt or "산책" in prompt:
            reasons.append(f"요청하신 쾌적한 산책 환경인 도시공원이 {infra.get('parks', 10)}개소 조성되어 있습니다.")
        if "청사" in prompt or "출퇴근" in prompt:
            reasons.append(f"정부청사 및 주요 출퇴근 거점까지 자차/대중교통 이동이 용이합니다.")

    top_domains = sorted(weights.items(), key=lambda x: x[1], reverse=True)[:3]
    for dom, w in top_domains:
        if w < 0.5:
            continue
        if dom == "education":
            acad = infra.get("academies", 0)
            if acad > 40:
                reasons.append(f"우선순위로 선택하신 교육 지표: 학원 수 {acad}개소로 세종시 최고 수준의 학군을 형성하고 있습니다.")
        elif dom == "transport":
            brt_walk = trans.get("brt_walking_minutes", 5)
            reasons.append(f"우선순위로 선택하신 교통 지표: BRT 정류장까지 도보 {brt_walk}분 거리로 세종/대전 광역 접근성이 우수합니다.")
        elif dom == "medical":
            hosp = infra.get("hospitals", 0)
            ped = infra.get("pediatric_clinics", 0)
            reasons.append(f"우선순위로 선택하신 의료 지표: 종합병원 {hosp}개소 및 소아과 {ped}개소가 반경 내 위치합니다.")
        elif dom == "culture" or dom == "convenience":
            parks = infra.get("parks", 0)
            reasons.append(f"우선순위로 선택하신 생활/문화 지표: 도시공원 {parks}개소 및 상권 인프라가 풍부합니다.")

    if not reasons:
        reasons.append(f"{name} 생활권은 예산과 출퇴근 조건에 전반적으로 높은 정주 적합도를 보여줍니다.")

    return reasons
