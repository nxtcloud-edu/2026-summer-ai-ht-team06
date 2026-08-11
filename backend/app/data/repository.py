from typing import Dict, List, Any
import copy

DOMAIN_LABELS = {
    "medical": "의료",
    "childcare": "출산·육아",
    "education": "교육",
    "jobs": "일자리",
    "housing": "주거",
    "transport": "교통",
    "convenience": "생활편의",
    "culture": "문화·여가",
    "elderly": "고령자 생활",
    "youth": "청년생활",
    "family": "가족정주",
    "digital": "디지털",
    "safety": "안전",
    "public_service": "공공서비스",
    "demographic": "인구구조",
    "floating_pop": "생활인구"
}

INDICATOR_METADATA = [
    {"indicator_id": "medical_access_time", "indicator_name": "종합병원 접근시간", "domain": "medical", "source": "공공데이터포털 / 건강보험심사평가원", "source_url": "https://www.data.go.kr", "reference_year": 2025, "unit": "분", "higher_is_better": False, "updated_at": "2025-12-01", "description": "생활권 중심에서 관내외 종합병원까지 평균 이동시간", "data_status": "official"},
    {"indicator_id": "clinic_count", "indicator_name": "의원 및 약국 수", "domain": "medical", "source": "행정안전부 / 지방행정인허가데이터", "source_url": "https://www.localdata.go.kr", "reference_year": 2025, "unit": "개소", "higher_is_better": True, "updated_at": "2025-12-01", "description": "해당 읍면동 내 위치한 병원, 의원, 약국 수의 총합", "data_status": "official"},
    {"indicator_id": "daycare_count", "indicator_name": "어린이집 및 유치원 수", "domain": "childcare", "source": "보건복지부 / 어린이집정보공개포털", "source_url": "https://childcare.go.kr", "reference_year": 2025, "unit": "개소", "higher_is_better": True, "updated_at": "2025-12-01", "description": "보육 및 유아교육 시설의 총합", "data_status": "official"},
    {"indicator_id": "newborn_rate", "indicator_name": "주민등록 인구 대비 출생률", "domain": "childcare", "source": "통계청 KOSIS / 주민등록인구통계", "source_url": "https://kosis.kr", "reference_year": 2025, "unit": "%", "higher_is_better": True, "updated_at": "2025-12-01", "description": "해당 읍면동 총 인구 대비 연간 신생아 수 비율", "data_status": "official"},
    {"indicator_id": "school_count", "indicator_name": "초·중·고교 수", "domain": "education", "source": "교육부 / 학교알리미", "source_url": "https://www.schoolinfo.go.kr", "reference_year": 2025, "unit": "개교", "higher_is_better": True, "updated_at": "2025-12-01", "description": "관할 구역 내 설치된 초등학교, 중학교, 고등학교 수", "data_status": "official"},
    {"indicator_id": "academy_count", "indicator_name": "사설 학원 수", "domain": "education", "source": "세종특별자치시 교육청", "source_url": "https://www.sje.go.kr", "reference_year": 2025, "unit": "개소", "higher_is_better": True, "updated_at": "2025-12-01", "description": "보습, 입시, 예술 등 세종교육청 등록 학원 수", "data_status": "official"},
    {"indicator_id": "job_count", "indicator_name": "기업체 종사자 수", "domain": "jobs", "source": "통계청 / 전국사업체조사", "source_url": "https://kosis.kr", "reference_year": 2025, "unit": "명", "higher_is_better": True, "updated_at": "2025-12-01", "description": "관내 기업 및 사업장에서 근무하는 종사자 수", "data_status": "official"},
    {"indicator_id": "employment_rate", "indicator_name": "청장년 고용률", "domain": "jobs", "source": "지역별고용조사 / 통계청", "source_url": "https://kosis.kr", "reference_year": 2025, "unit": "%", "higher_is_better": True, "updated_at": "2025-12-01", "description": "15세 이상 64세 이하 경제활동인구 중 취업자 비율", "data_status": "official"},
    {"indicator_id": "housing_cost_ratio", "indicator_name": "소득 대비 주거비 부담률", "domain": "housing", "source": "국토교통부 / 주거실태조사", "source_url": "https://stat.molit.go.kr", "reference_year": 2025, "unit": "%", "higher_is_better": False, "updated_at": "2025-12-01", "description": "가구 소득 대비 평균 주거 비용 비율", "data_status": "official"},
    {"indicator_id": "apartment_ratio", "indicator_name": "주택 중 아파트 비율", "domain": "housing", "source": "세종특별자치시 주택통계", "source_url": "https://www.sejong.go.kr", "reference_year": 2025, "unit": "%", "higher_is_better": True, "updated_at": "2025-12-01", "description": "전체 거주 주택 중 아파트가 차지하는 비율", "data_status": "official"},
    {"indicator_id": "bus_stop_access", "indicator_name": "대중교통 평균 대기시간", "domain": "transport", "source": "세종특별자치시 교통정보센터", "source_url": "https://bis.sejong.go.kr", "reference_year": 2025, "unit": "분", "higher_is_better": False, "updated_at": "2025-12-01", "description": "버스정류장에서의 버스 배차 및 평균 대기시간", "data_status": "official"},
    {"indicator_id": "traffic_accident_rate", "indicator_name": "교통사고 위험지수", "domain": "transport", "source": "도로교통공단 / TAAS", "source_url": "http://taas.koroad.or.kr", "reference_year": 2025, "unit": "지수", "higher_is_better": False, "updated_at": "2025-12-01", "description": "인구 및 통행량 대비 교통사고 빈도 및 위험 지수", "data_status": "official"},
    {"indicator_id": "mart_count", "indicator_name": "대형마트 및 상권 밀집도", "domain": "convenience", "source": "소상공인시장진흥공단 / 상가정보", "source_url": "https://www.sbiz.or.kr", "reference_year": 2025, "unit": "지수", "higher_is_better": True, "updated_at": "2025-12-01", "description": "생활 밀착형 상가 및 대형 마트 접근 용이성", "data_status": "official"},
    {"indicator_id": "convenience_store_count", "indicator_name": "편의점 및 소매점 수", "domain": "convenience", "source": "행정안전부 / 지방행정인허가", "source_url": "https://www.localdata.go.kr", "reference_year": 2025, "unit": "개소", "higher_is_better": True, "updated_at": "2025-12-01", "description": "읍면동 내 편의점 및 소매 가업체 수", "data_status": "official"},
    {"indicator_id": "park_access", "indicator_name": "공원/녹지 접근시간", "domain": "culture", "source": "산림청 / 도시림현황", "source_url": "https://www.forest.go.kr", "reference_year": 2025, "unit": "분", "higher_is_better": False, "updated_at": "2025-12-01", "description": "도시공원 및 녹지까지의 도보 이동시간", "data_status": "official"},
    {"indicator_id": "cultural_facility_count", "indicator_name": "문화·체육 인프라 수", "domain": "culture", "source": "문화체육관광부 / 전국문화기반시설총람", "source_url": "https://www.mcst.go.kr", "reference_year": 2025, "unit": "개소", "higher_is_better": True, "updated_at": "2025-12-01", "description": "도서관, 박물관, 체육시설 수의 총합", "data_status": "official"},
    {"indicator_id": "public_wifi_count", "indicator_name": "공공 와이파이 AP 수", "domain": "digital", "source": "과학기술정보통신부 / 무선인터넷 정보", "source_url": "https://www.wififree.kr", "reference_year": 2025, "unit": "개", "higher_is_better": True, "updated_at": "2025-12-01", "description": "공공장소 및 정류장에 설치된 무료 공공 와이파이 단말 수", "data_status": "official"},
    {"indicator_id": "cctv_digital_ratio", "indicator_name": "지능형 CCTV 연계율", "domain": "digital", "source": "세종특별자치시 도시통합정보센터", "source_url": "https://www.sejong.go.kr", "reference_year": 2025, "unit": "%", "higher_is_better": True, "updated_at": "2025-12-01", "description": "스마트 지능형 CCTV 비율", "data_status": "official"},
    {"indicator_id": "crime_rate", "indicator_name": "5대 범죄 발생율", "domain": "safety", "source": "경찰청 / 치안통계", "source_url": "https://www.police.go.kr", "reference_year": 2025, "unit": "건/만명", "higher_is_better": False, "updated_at": "2025-12-01", "description": "주민 1만 명당 연간 5대 강력범죄 발생 건수", "data_status": "official"},
    {"indicator_id": "fire_safety_index", "indicator_name": "소방 골든타임 확보율", "domain": "safety", "source": "소방청 / 소방행정통계", "source_url": "https://www.nfa.go.kr", "reference_year": 2025, "unit": "%", "higher_is_better": True, "updated_at": "2025-12-01", "description": "소방차 7분 이내 현장 도착 비율", "data_status": "official"},
    {"indicator_id": "center_access", "indicator_name": "행정복지센터 이동시간", "domain": "public_service", "source": "세종특별자치시 행정구역정보", "source_url": "https://www.sejong.go.kr", "reference_year": 2025, "unit": "분", "higher_is_better": False, "updated_at": "2025-12-01", "description": "주요 주거 단지에서 주민센터까지 평균 도보 시간", "data_status": "official"},
    {"indicator_id": "administrative_complaints", "indicator_name": "행정 민원 만족도", "domain": "public_service", "source": "행정안전부 / 국민신문고", "source_url": "https://www.epeople.go.kr", "reference_year": 2025, "unit": "점", "higher_is_better": True, "updated_at": "2025-12-01", "description": "행정서비스 및 민원 접수 처리 체감 만족도 점수", "data_status": "official"},
    {"indicator_id": "young_population_ratio", "indicator_name": "청년인구(19~34세) 비율", "domain": "demographic", "source": "행정안전부 / 주민등록인구통계", "source_url": "https://www.mois.go.kr", "reference_year": 2025, "unit": "%", "higher_is_better": True, "updated_at": "2025-12-01", "description": "전체 등록 인구 중 만 19세 이상 34세 이하 인구 비중", "data_status": "official"},
    {"indicator_id": "elderly_population_ratio", "indicator_name": "고령인구(65세 이상) 비율", "domain": "demographic", "source": "행정안전부 / 주민등록인구통계", "source_url": "https://www.mois.go.kr", "reference_year": 2025, "unit": "%", "higher_is_better": True, "updated_at": "2025-12-01", "description": "전체 등록 인구 중 만 65세 이상 인구 비중", "data_status": "official"},
    {"indicator_id": "daily_floating_pop", "indicator_name": "일평균 유동인구수", "domain": "floating_pop", "source": "통신사 빅데이터 / 세종시 생활인구", "source_url": "https://www.sejong.go.kr", "reference_year": 2025, "unit": "천명/일", "higher_is_better": True, "updated_at": "2025-12-01", "description": "평일 모바일 신호 기준 읍면동 내부 평균 활동인구", "data_status": "official"},
    {"indicator_id": "weekend_floating_pop", "indicator_name": "주말 유동인구수", "domain": "floating_pop", "source": "통신사 빅데이터 / 세종시 생활인구", "source_url": "https://www.sejong.go.kr", "reference_year": 2025, "unit": "천명/일", "higher_is_better": True, "updated_at": "2025-12-01", "description": "토·일요일 모바일 신호 기준 읍면동 내부 평균 활동인구", "data_status": "official"}
]

# EXACT 15 SPECIFIED SEJONG NEIGHBORHOODS DATASET
RAW_DISTRICT_DATA = [
    {
        "district_id": "boram",
        "name": "보람동",
        "one_sentence_summary": "세종시청 및 남측 행정타운이 위치하고 교육·공공서비스 환경이 우수한 남측 중심 생활권",
        "resident_rating": 4.7,
        "resident_reviews": [
            {"user": "시청 공무원", "text": "시청 직주근접이고 금강 보행교 야경 산책이 환상적입니다.", "rating": 5},
            {"user": "초등생 학부모", "text": "보람초 보람중 학군이 안심할 수 있고 공공도서관도 매우 가깝습니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 6.40, "median_sale_price": 6.30, "sale_transaction_count_3m": 31,
            "avg_jeonse_price": 3.6, "jeonse_ratio": 56.2, "avg_monthly_deposit": 3000, "avg_monthly_rent": 90, "price_change_1y": 2.9
        },
        "transport": {
            "nearest_bus_stop_name": "세종시청 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 130,
            "nearest_brt_stop_name": "보람동/세종시청 BRT 정류장", "brt_walking_minutes": 4, "brt_distance_meters": 290,
            "brt_routes": ["B0", "B1"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 26, "to_osong_transit": 32, "to_daejeon_car": 22, "to_daejeon_transit": 30,
            "to_cheongju_airport_car": 45, "to_cheongju_airport_transit": 68
        },
        "infrastructure": {
            "admin_centers": 2, "libraries": 2, "sports_facilities": 5, "parks": 12, "public_parking": 11,
            "hospitals": 1, "pediatric_clinics": 3, "pharmacies": 12,
            "daycare_centers": 14, "kindergartens": 5, "elementary_schools": 3, "middle_schools": 1, "high_schools": 1, "academies": 38,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 5
        },
        "demographics": {
            "youth_2030_ratio": 21.0, "youth_2030_percentile": 0.45,
            "weekday_population": 28.0, "weekend_population": 21.2, "weekend_weekday_ratio": 0.75
        },
        "safety": {
            "cctv_count_500m": 62, "streetlight_density_percentile": 0.15,
            "crime_3y_total": 38, "crimes_by_type": {"theft": 20, "violence": 11, "other": 7}, "pedestrian_accidents_3y": 1
        },
        "future_development": [
            {
                "name": "세종지방법원 및 검찰청 건립",
                "category": "PUBLIC", "status": "ANNOUNCED", "status_ko": "계획 발표",
                "expected_year": 2030, "distance_km": 0.7,
                "description": "법원 단지 조성을 통한 남측 행정타운 완성",
                "source_name": "법원행정처 공시", "source_date": "2025.10"
            }
        ],
        "raw_indicators": {
            "medical_access_time": 5.0, "clinic_count": 60.0, "daycare_count": 26.0, "newborn_rate": 1.25,
            "school_count": 6.0, "academy_count": 140.0, "job_count": 8900.0, "employment_rate": 72.0,
            "housing_cost_ratio": 27.5, "apartment_ratio": 97.0, "bus_stop_access": 4.0, "traffic_accident_rate": 2.1,
            "mart_count": 82.0, "convenience_store_count": 24.0, "park_access": 5.0, "cultural_facility_count": 7.0,
            "public_wifi_count": 62.0, "cctv_digital_ratio": 95.0, "crime_rate": 3.0, "fire_safety_index": 95.0,
            "center_access": 2.0, "administrative_complaints": 92.0, "young_population_ratio": 21.0, "elderly_population_ratio": 6.5,
            "daily_floating_pop": 28.0, "weekend_floating_pop": 21.2
        }
    },
    {
        "district_id": "naseong",
        "name": "나성동",
        "one_sentence_summary": "세종시 최대 일자리 밀집지이자 2030 청년 인구와 중심상업지구가 활발한 세종의 핫플레이스",
        "resident_rating": 4.8,
        "resident_reviews": [
            {"user": "직장인 4년차", "text": "어반트리움 상권과 백화점 예정지가 바로 옆이고 BRT 접근성이 최고입니다.", "rating": 5},
            {"user": "신혼부부", "text": "밤에도 환하고 문화시설이 많아 활기차지만 주말에 약간 번잡할 수 있어요.", "rating": 4}
        ],
        "real_estate": {
            "avg_sale_price": 7.60, "median_sale_price": 7.45, "sale_transaction_count_3m": 51,
            "avg_jeonse_price": 4.2, "jeonse_ratio": 55.2, "avg_monthly_deposit": 5000, "avg_monthly_rent": 120, "price_change_1y": 5.4
        },
        "transport": {
            "nearest_bus_stop_name": "나성동 어반트리움 정류장", "bus_stop_walking_minutes": 1, "bus_stop_distance_meters": 90,
            "nearest_brt_stop_name": "나성동 BRT 정류장", "brt_walking_minutes": 3, "brt_distance_meters": 210,
            "brt_routes": ["B0", "B1", "B2", "B3", "B4"], "brt_headway_min": 4, "brt_headway_max": 7,
            "to_osong_car": 22, "to_osong_transit": 28, "to_daejeon_car": 25, "to_daejeon_transit": 32,
            "to_cheongju_airport_car": 42, "to_cheongju_airport_transit": 60
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 1, "sports_facilities": 8, "parks": 7, "public_parking": 25,
            "hospitals": 1, "pediatric_clinics": 2, "pharmacies": 22,
            "daycare_centers": 8, "kindergartens": 2, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 28,
            "nearest_elementary_minutes": 6, "nearest_middle_minutes": 10
        },
        "demographics": {
            "youth_2030_ratio": 31.5, "youth_2030_percentile": 0.05,
            "weekday_population": 48.0, "weekend_population": 42.5, "weekend_weekday_ratio": 0.88
        },
        "safety": {
            "cctv_count_500m": 75, "streetlight_density_percentile": 0.05,
            "crime_3y_total": 88, "crimes_by_type": {"theft": 42, "violence": 30, "other": 16}, "pedestrian_accidents_3y": 4
        },
        "future_development": [
            {
                "name": "세종 예술의전당 국립박물관단지 개관",
                "category": "COMMERCIAL", "status": "EXPECTED_OPEN", "status_ko": "개관 예정",
                "expected_year": 2026, "distance_km": 0.6,
                "description": "국립 어린이박물관 및 도시건축박물관 추가 개관",
                "source_name": "행정중심복합도시건설청", "source_date": "2026.01"
            }
        ],
        "raw_indicators": {
            "medical_access_time": 6.5, "clinic_count": 85.0, "daycare_count": 14.0, "newborn_rate": 0.85,
            "school_count": 3.0, "academy_count": 98.0, "job_count": 12500.0, "employment_rate": 78.0,
            "housing_cost_ratio": 34.0, "apartment_ratio": 88.0, "bus_stop_access": 3.2, "traffic_accident_rate": 4.8,
            "mart_count": 98.0, "convenience_store_count": 68.0, "park_access": 7.5, "cultural_facility_count": 18.0,
            "public_wifi_count": 75.0, "cctv_digital_ratio": 93.0, "crime_rate": 6.8, "fire_safety_index": 96.0,
            "center_access": 3.5, "administrative_complaints": 91.0, "young_population_ratio": 31.5, "elderly_population_ratio": 4.5,
            "daily_floating_pop": 48.0, "weekend_floating_pop": 42.5
        }
    },
    {
        "district_id": "dodam",
        "name": "도담동",
        "one_sentence_summary": "충남대병원 중심의 탁월한 의료 인프라와 BRT 직결 교통 접근성을 갖춘 중심 생활권",
        "resident_rating": 4.6,
        "resident_reviews": [
            {"user": "정부청사 직장인", "text": "청사까지 걸어서 출퇴근 가능하고 집 바로 앞에 BRT 타기가 매우 편합니다.", "rating": 5},
            {"user": "주부 5년차", "text": "충남대병원이 가까워서 야간에 아이 아플 때 정말 안심됩니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 6.25, "median_sale_price": 6.10, "sale_transaction_count_3m": 42,
            "avg_jeonse_price": 3.5, "jeonse_ratio": 56.0, "avg_monthly_deposit": 3000, "avg_monthly_rent": 90, "price_change_1y": 3.2
        },
        "transport": {
            "nearest_bus_stop_name": "도담동 도램마을 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 150,
            "nearest_brt_stop_name": "도담동 BRT 정류장", "brt_walking_minutes": 4, "brt_distance_meters": 310,
            "brt_routes": ["B0", "B1", "B2", "B3"], "brt_headway_min": 5, "brt_headway_max": 8,
            "to_osong_car": 16, "to_osong_transit": 22, "to_daejeon_car": 30, "to_daejeon_transit": 38,
            "to_cheongju_airport_car": 35, "to_cheongju_airport_transit": 54
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 3, "sports_facilities": 6, "parks": 15, "public_parking": 12,
            "hospitals": 2, "pediatric_clinics": 5, "pharmacies": 18,
            "daycare_centers": 15, "kindergartens": 5, "elementary_schools": 3, "middle_schools": 2, "high_schools": 1, "academies": 45,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 5
        },
        "demographics": {
            "youth_2030_ratio": 22.0, "youth_2030_percentile": 0.40,
            "weekday_population": 29.5, "weekend_population": 23.0, "weekend_weekday_ratio": 0.78
        },
        "safety": {
            "cctv_count_500m": 58, "streetlight_density_percentile": 0.20,
            "crime_3y_total": 62, "crimes_by_type": {"theft": 28, "violence": 18, "other": 16}, "pedestrian_accidents_3y": 2
        },
        "future_development": [
            {
                "name": "세종충남대학교병원 2단계 증축",
                "category": "PUBLIC", "status": "CONFIRMED", "status_ko": "추진 확정",
                "expected_year": 2027, "distance_km": 0.8,
                "description": "응급의료센터 확장 및 소아전문응급센터 유치 사업",
                "source_name": "충남대학교병원 공시자료", "source_date": "2026.02"
            }
        ],
        "raw_indicators": {
            "medical_access_time": 3.0, "clinic_count": 72.0, "daycare_count": 28.0, "newborn_rate": 1.10,
            "school_count": 6.0, "academy_count": 120.0, "job_count": 5200.0, "employment_rate": 66.5,
            "housing_cost_ratio": 26.0, "apartment_ratio": 92.0, "bus_stop_access": 4.5, "traffic_accident_rate": 2.5,
            "mart_count": 92.0, "convenience_store_count": 32.0, "park_access": 4.5, "cultural_facility_count": 8.0,
            "public_wifi_count": 58.0, "cctv_digital_ratio": 90.0, "crime_rate": 4.2, "fire_safety_index": 94.0,
            "center_access": 4.5, "administrative_complaints": 88.0, "young_population_ratio": 22.0, "elderly_population_ratio": 8.5,
            "daily_floating_pop": 29.5, "weekend_floating_pop": 23.0
        }
    },
    {
        "district_id": "saerom",
        "name": "새롬동",
        "one_sentence_summary": "세종시 최고의 학원가 및 중심 상권 접근성을 지닌 선호도 높은 고품격 주거지",
        "resident_rating": 4.7,
        "resident_reviews": [
            {"user": "초중등 학부모", "text": "새뜸마을 학원가가 160개 넘어서 아이들 교육시키기엔 세종에서 제일 좋아요.", "rating": 5},
            {"user": "자영업자", "text": "항상 안정적인 인구가 거주하고 공원이 잘 조성되어 있어 만족합니다.", "rating": 4}
        ],
        "real_estate": {
            "avg_sale_price": 6.85, "median_sale_price": 6.70, "sale_transaction_count_3m": 29,
            "avg_jeonse_price": 3.8, "jeonse_ratio": 55.4, "avg_monthly_deposit": 3000, "avg_monthly_rent": 95, "price_change_1y": 4.1
        },
        "transport": {
            "nearest_bus_stop_name": "새롬동 새뜸마을 정류장", "bus_stop_walking_minutes": 3, "bus_stop_distance_meters": 180,
            "nearest_brt_stop_name": "한솔동/새롬동 BRT 정류장", "brt_walking_minutes": 6, "brt_distance_meters": 450,
            "brt_routes": ["B0", "B1", "B2"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 20, "to_osong_transit": 26, "to_daejeon_car": 28, "to_daejeon_transit": 36,
            "to_cheongju_airport_car": 40, "to_cheongju_airport_transit": 62
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 5, "parks": 11, "public_parking": 9,
            "hospitals": 1, "pediatric_clinics": 4, "pharmacies": 14,
            "daycare_centers": 16, "kindergartens": 6, "elementary_schools": 4, "middle_schools": 2, "high_schools": 2, "academies": 62,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 6
        },
        "demographics": {
            "youth_2030_ratio": 19.5, "youth_2030_percentile": 0.55,
            "weekday_population": 22.0, "weekend_population": 19.5, "weekend_weekday_ratio": 0.88
        },
        "safety": {
            "cctv_count_500m": 48, "streetlight_density_percentile": 0.25,
            "crime_3y_total": 35, "crimes_by_type": {"theft": 18, "violence": 9, "other": 8}, "pedestrian_accidents_3y": 1
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 7.2, "clinic_count": 54.0, "daycare_count": 32.0, "newborn_rate": 1.30,
            "school_count": 7.0, "academy_count": 162.0, "job_count": 3100.0, "employment_rate": 64.0,
            "housing_cost_ratio": 28.5, "apartment_ratio": 98.0, "bus_stop_access": 5.0, "traffic_accident_rate": 1.5,
            "mart_count": 85.0, "convenience_store_count": 22.0, "park_access": 6.0, "cultural_facility_count": 5.0,
            "public_wifi_count": 48.0, "cctv_digital_ratio": 85.0, "crime_rate": 2.8, "fire_safety_index": 89.0,
            "center_access": 5.0, "administrative_complaints": 83.0, "young_population_ratio": 19.5, "elderly_population_ratio": 6.8,
            "daily_floating_pop": 22.0, "weekend_floating_pop": 19.5
        }
    },
    {
        "district_id": "jongchon",
        "name": "종촌동",
        "one_sentence_summary": "몰바이브 상권과 CGV, 종합복지센터가 밀집하여 생활편의성이 매우 뛰어난 주거 생활권",
        "resident_rating": 4.7,
        "resident_reviews": [
            {"user": "학부모", "text": "CGV 영화관과 항아리 상권에 병의원이 빼곡해서 생활하기 진짜 편해요.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 5.60, "median_sale_price": 5.50, "sale_transaction_count_3m": 35,
            "avg_jeonse_price": 3.1, "jeonse_ratio": 55.3, "avg_monthly_deposit": 3000, "avg_monthly_rent": 85, "price_change_1y": 2.4
        },
        "transport": {
            "nearest_bus_stop_name": "종촌동 가재마을 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 140,
            "nearest_brt_stop_name": "정부청사 BRT 정류장 (도보이동)", "brt_walking_minutes": 9, "brt_distance_meters": 650,
            "brt_routes": ["B0", "B1", "B2"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 19, "to_osong_transit": 25, "to_daejeon_car": 30, "to_daejeon_transit": 40,
            "to_cheongju_airport_car": 38, "to_cheongju_airport_transit": 56
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 5, "parks": 10, "public_parking": 12,
            "hospitals": 1, "pediatric_clinics": 4, "pharmacies": 15,
            "daycare_centers": 15, "kindergartens": 5, "elementary_schools": 3, "middle_schools": 1, "high_schools": 1, "academies": 58,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 6
        },
        "demographics": {
            "youth_2030_ratio": 20.5, "youth_2030_percentile": 0.50,
            "weekday_population": 21.0, "weekend_population": 18.5, "weekend_weekday_ratio": 0.88
        },
        "safety": {
            "cctv_count_500m": 50, "streetlight_density_percentile": 0.20,
            "crime_3y_total": 32, "crimes_by_type": {"theft": 16, "violence": 10, "other": 6}, "pedestrian_accidents_3y": 1
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 6.8, "clinic_count": 68.0, "daycare_count": 30.0, "newborn_rate": 1.35,
            "school_count": 5.0, "academy_count": 145.0, "job_count": 2900.0, "employment_rate": 63.0,
            "housing_cost_ratio": 25.0, "apartment_ratio": 96.0, "bus_stop_access": 4.5, "traffic_accident_rate": 1.4,
            "mart_count": 88.0, "convenience_store_count": 24.0, "park_access": 5.0, "cultural_facility_count": 6.0,
            "public_wifi_count": 50.0, "cctv_digital_ratio": 88.0, "crime_rate": 2.7, "fire_safety_index": 90.0,
            "center_access": 4.0, "administrative_complaints": 86.0, "young_population_ratio": 20.5, "elderly_population_ratio": 7.0,
            "daily_floating_pop": 21.0, "weekend_floating_pop": 18.5
        }
    },
    {
        "district_id": "goun",
        "name": "고운동",
        "one_sentence_summary": "쾌적하고 조용한 서측 주택단지이자 신생아 및 영유아 비율이 높은 가족친화형 생활권",
        "resident_rating": 4.5,
        "resident_reviews": [
            {"user": "다자녀 부모", "text": "집값이 상대적으로 합리적이고 고운뜰 공원이 커서 어린 아이들 기르기 최고입니다.", "rating": 5},
            {"user": "자차 운전자", "text": "BRT 이용엔 버스 환승이 필요하지만 자차로 청사 이동하긴 조용하고 편해요.", "rating": 4}
        ],
        "real_estate": {
            "avg_sale_price": 4.95, "median_sale_price": 4.85, "sale_transaction_count_3m": 38,
            "avg_jeonse_price": 2.7, "jeonse_ratio": 54.5, "avg_monthly_deposit": 2000, "avg_monthly_rent": 75, "price_change_1y": 1.5
        },
        "transport": {
            "nearest_bus_stop_name": "고운동 가락마을 정류장", "bus_stop_walking_minutes": 4, "bus_stop_distance_meters": 250,
            "nearest_brt_stop_name": "아름동 BRT 정류장 (버스환승)", "brt_walking_minutes": 14, "brt_distance_meters": 1100,
            "brt_routes": ["1000", "1004"], "brt_headway_min": 10, "brt_headway_max": 15,
            "to_osong_car": 22, "to_osong_transit": 32, "to_daejeon_car": 36, "to_daejeon_transit": 50,
            "to_cheongju_airport_car": 42, "to_cheongju_airport_transit": 65
        },
        "infrastructure": {
            "admin_centers": 2, "libraries": 2, "sports_facilities": 5, "parks": 18, "public_parking": 10,
            "hospitals": 0, "pediatric_clinics": 2, "pharmacies": 7,
            "daycare_centers": 22, "kindergartens": 7, "elementary_schools": 4, "middle_schools": 2, "high_schools": 1, "academies": 25,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 6
        },
        "demographics": {
            "youth_2030_ratio": 14.5, "youth_2030_percentile": 0.95,
            "weekday_population": 14.2, "weekend_population": 13.0, "weekend_weekday_ratio": 0.91
        },
        "safety": {
            "cctv_count_500m": 40, "streetlight_density_percentile": 0.30,
            "crime_3y_total": 24, "crimes_by_type": {"theft": 12, "violence": 8, "other": 4}, "pedestrian_accidents_3y": 0
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 12.0, "clinic_count": 30.0, "daycare_count": 38.0, "newborn_rate": 1.50,
            "school_count": 9.0, "academy_count": 110.0, "job_count": 1800.0, "employment_rate": 60.0,
            "housing_cost_ratio": 23.0, "apartment_ratio": 91.0, "bus_stop_access": 8.5, "traffic_accident_rate": 1.1,
            "mart_count": 62.0, "convenience_store_count": 15.0, "park_access": 3.8, "cultural_facility_count": 5.0,
            "public_wifi_count": 40.0, "cctv_digital_ratio": 84.0, "crime_rate": 2.2, "fire_safety_index": 88.0,
            "center_access": 8.0, "administrative_complaints": 80.0, "young_population_ratio": 14.5, "elderly_population_ratio": 7.2,
            "daily_floating_pop": 14.2, "weekend_floating_pop": 13.0
        }
    },
    {
        "district_id": "areum",
        "name": "아름동",
        "one_sentence_summary": "교육 인프라와 공원 녹지가 우수하여 자녀 양육 및 가족 정주에 우수한 주거형 생활권",
        "resident_rating": 4.6,
        "resident_reviews": [
            {"user": "두 자녀 부모", "text": "아름동 복합커뮤니티 센터 도서관이 아주 잘되어 있고 초중고 학군이 붙어 있어요.", "rating": 5},
            {"user": "실거주 6년차", "text": "단지 바로 뒤 고운뜰 공원이 있어서 주말에 가족들과 산책하기 최고입니다.", "rating": 4}
        ],
        "real_estate": {
            "avg_sale_price": 5.84, "median_sale_price": 5.75, "sale_transaction_count_3m": 34,
            "avg_jeonse_price": 3.2, "jeonse_ratio": 54.8, "avg_monthly_deposit": 3000, "avg_monthly_rent": 85, "price_change_1y": 2.8
        },
        "transport": {
            "nearest_bus_stop_name": "아름동범지기마을 정류장", "bus_stop_walking_minutes": 3, "bus_stop_distance_meters": 210,
            "nearest_brt_stop_name": "도담동/아름동 BRT 정류장", "brt_walking_minutes": 7, "brt_distance_meters": 520,
            "brt_routes": ["B0", "B1", "B2"], "brt_headway_min": 7, "brt_headway_max": 10,
            "to_osong_car": 18, "to_osong_transit": 24, "to_daejeon_car": 32, "to_daejeon_transit": 41,
            "to_cheongju_airport_car": 37, "to_cheongju_airport_transit": 58
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 4, "parks": 12, "public_parking": 8,
            "hospitals": 1, "pediatric_clinics": 3, "pharmacies": 10,
            "daycare_centers": 12, "kindergartens": 4, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 31,
            "nearest_elementary_minutes": 4, "nearest_middle_minutes": 8
        },
        "demographics": {
            "youth_2030_ratio": 16.5, "youth_2030_percentile": 0.88,
            "weekday_population": 18.5, "weekend_population": 15.2, "weekend_weekday_ratio": 0.82
        },
        "safety": {
            "cctv_count_500m": 42, "streetlight_density_percentile": 0.35,
            "crime_3y_total": 47, "crimes_by_type": {"theft": 21, "violence": 13, "other": 13}, "pedestrian_accidents_3y": 1
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 9.5, "clinic_count": 48.0, "daycare_count": 35.0, "newborn_rate": 1.45,
            "school_count": 8.0, "academy_count": 185.0, "job_count": 2800.0, "employment_rate": 62.0,
            "housing_cost_ratio": 24.5, "apartment_ratio": 95.0, "bus_stop_access": 6.8, "traffic_accident_rate": 1.2,
            "mart_count": 78.0, "convenience_store_count": 18.0, "park_access": 5.2, "cultural_facility_count": 6.0,
            "public_wifi_count": 42.0, "cctv_digital_ratio": 88.0, "crime_rate": 3.1, "fire_safety_index": 92.0,
            "center_access": 6.0, "administrative_complaints": 85.0, "young_population_ratio": 16.5, "elderly_population_ratio": 7.5,
            "daily_floating_pop": 18.5, "weekend_floating_pop": 15.2
        }
    },
    {
        "district_id": "hansol",
        "name": "한솔동",
        "one_sentence_summary": "금강 수변공원 조망권과 안정적인 주택단지가 형성된 친환경 첫마을 생활권",
        "resident_rating": 4.5,
        "resident_reviews": [
            {"user": "첫마을 8년 거주", "text": "금강변 따라 걷는 보행교 산책이 최고이고 대전 방향 이동이 수월합니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 5.40, "median_sale_price": 5.30, "sale_transaction_count_3m": 22,
            "avg_jeonse_price": 3.0, "jeonse_ratio": 55.5, "avg_monthly_deposit": 2000, "avg_monthly_rent": 80, "price_change_1y": 1.9
        },
        "transport": {
            "nearest_bus_stop_name": "한솔동 첫마을 정류장", "bus_stop_walking_minutes": 3, "bus_stop_distance_meters": 190,
            "nearest_brt_stop_name": "한솔동 BRT 정류장", "brt_walking_minutes": 5, "brt_distance_meters": 380,
            "brt_routes": ["B0", "B1", "B2"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 21, "to_osong_transit": 27, "to_daejeon_car": 26, "to_daejeon_transit": 34,
            "to_cheongju_airport_car": 41, "to_cheongju_airport_transit": 60
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 4, "parks": 14, "public_parking": 7,
            "hospitals": 1, "pediatric_clinics": 2, "pharmacies": 8,
            "daycare_centers": 11, "kindergartens": 4, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 22,
            "nearest_elementary_minutes": 4, "nearest_middle_minutes": 7
        },
        "demographics": {
            "youth_2030_ratio": 15.5, "youth_2030_percentile": 0.90,
            "weekday_population": 15.0, "weekend_population": 12.0, "weekend_weekday_ratio": 0.80
        },
        "safety": {
            "cctv_count_500m": 35, "streetlight_density_percentile": 0.30,
            "crime_3y_total": 29, "crimes_by_type": {"theft": 14, "violence": 9, "other": 6}, "pedestrian_accidents_3y": 1
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 8.0, "clinic_count": 41.0, "daycare_count": 22.0, "newborn_rate": 1.15,
            "school_count": 5.0, "academy_count": 95.0, "job_count": 2100.0, "employment_rate": 61.5,
            "housing_cost_ratio": 22.8, "apartment_ratio": 94.0, "bus_stop_access": 5.8, "traffic_accident_rate": 1.6,
            "mart_count": 70.0, "convenience_store_count": 16.0, "park_access": 4.0, "cultural_facility_count": 4.0,
            "public_wifi_count": 35.0, "cctv_digital_ratio": 80.0, "crime_rate": 2.5, "fire_safety_index": 86.0,
            "center_access": 6.8, "administrative_complaints": 82.0, "young_population_ratio": 15.5, "elderly_population_ratio": 8.0,
            "daily_floating_pop": 15.0, "weekend_floating_pop": 12.0
        }
    },
    {
        "district_id": "sodam",
        "name": "소담동",
        "one_sentence_summary": "세종법원검찰청 예정지 및 글벗 학군, 금강변 정주환경이 갖춰진 남측 신흥 핵심 주거지",
        "resident_rating": 4.7,
        "resident_reviews": [
            {"user": "법조계 직장인", "text": "법원 예정부지 앞이라 장기적인 정주 가치가 높고 아파트 단지가 쾌적해요.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 6.50, "median_sale_price": 6.40, "sale_transaction_count_3m": 26,
            "avg_jeonse_price": 3.6, "jeonse_ratio": 55.4, "avg_monthly_deposit": 3000, "avg_monthly_rent": 90, "price_change_1y": 3.2
        },
        "transport": {
            "nearest_bus_stop_name": "소담동 새샘마을 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 130,
            "nearest_brt_stop_name": "소담동 BRT 정류장", "brt_walking_minutes": 4, "brt_distance_meters": 270,
            "brt_routes": ["B0", "B1"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 25, "to_osong_transit": 31, "to_daejeon_car": 21, "to_daejeon_transit": 29,
            "to_cheongju_airport_car": 43, "to_cheongju_airport_transit": 66
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 4, "parks": 11, "public_parking": 10,
            "hospitals": 1, "pediatric_clinics": 3, "pharmacies": 11,
            "daycare_centers": 13, "kindergartens": 4, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 32,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 5
        },
        "demographics": {
            "youth_2030_ratio": 21.5, "youth_2030_percentile": 0.42,
            "weekday_population": 22.0, "weekend_population": 18.0, "weekend_weekday_ratio": 0.81
        },
        "safety": {
            "cctv_count_500m": 50, "streetlight_density_percentile": 0.20,
            "crime_3y_total": 26, "crimes_by_type": {"theft": 13, "violence": 8, "other": 5}, "pedestrian_accidents_3y": 0
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 5.5, "clinic_count": 52.0, "daycare_count": 24.0, "newborn_rate": 1.30,
            "school_count": 4.0, "academy_count": 115.0, "job_count": 3200.0, "employment_rate": 69.0,
            "housing_cost_ratio": 27.0, "apartment_ratio": 97.0, "bus_stop_access": 4.0, "traffic_accident_rate": 1.3,
            "mart_count": 80.0, "convenience_store_count": 20.0, "park_access": 4.5, "cultural_facility_count": 6.0,
            "public_wifi_count": 50.0, "cctv_digital_ratio": 91.0, "crime_rate": 2.2, "fire_safety_index": 93.0,
            "center_access": 3.0, "administrative_complaints": 88.0, "young_population_ratio": 21.5, "elderly_population_ratio": 6.0,
            "daily_floating_pop": 22.0, "weekend_floating_pop": 18.0
        }
    },
    {
        "district_id": "daepyeong",
        "name": "대평동",
        "one_sentence_summary": "세종시 남측 관문이자 세종 고속시외버스터미널 및 대형마트(코스트코)가 위치한 교양 정주 생활권",
        "resident_rating": 4.6,
        "resident_reviews": [
            {"user": "자차 출퇴근족", "text": "대전 유성이나 둔산동으로 빠져나가기 세종에서 가장 빠르고 코스트코 장보기 편합니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 6.20, "median_sale_price": 6.10, "sale_transaction_count_3m": 21,
            "avg_jeonse_price": 3.5, "jeonse_ratio": 56.5, "avg_monthly_deposit": 3000, "avg_monthly_rent": 90, "price_change_1y": 2.7
        },
        "transport": {
            "nearest_bus_stop_name": "세종시외버스터미널 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 110,
            "nearest_brt_stop_name": "대평동 BRT 정류장", "brt_walking_minutes": 3, "brt_distance_meters": 220,
            "brt_routes": ["B0", "B1", "B2"], "brt_headway_min": 5, "brt_headway_max": 8,
            "to_osong_car": 25, "to_osong_transit": 31, "to_daejeon_car": 18, "to_daejeon_transit": 25,
            "to_cheongju_airport_car": 44, "to_cheongju_airport_transit": 65
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 1, "sports_facilities": 4, "parks": 10, "public_parking": 14,
            "hospitals": 1, "pediatric_clinics": 2, "pharmacies": 9,
            "daycare_centers": 10, "kindergartens": 3, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 22,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 5
        },
        "demographics": {
            "youth_2030_ratio": 22.5, "youth_2030_percentile": 0.40,
            "weekday_population": 31.0, "weekend_population": 25.0, "weekend_weekday_ratio": 0.80
        },
        "safety": {
            "cctv_count_500m": 48, "streetlight_density_percentile": 0.20,
            "crime_3y_total": 33, "crimes_by_type": {"theft": 17, "violence": 10, "other": 6}, "pedestrian_accidents_3y": 1
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 6.5, "clinic_count": 42.0, "daycare_count": 20.0, "newborn_rate": 1.20,
            "school_count": 4.0, "academy_count": 75.0, "job_count": 4500.0, "employment_rate": 70.0,
            "housing_cost_ratio": 26.5, "apartment_ratio": 96.0, "bus_stop_access": 3.5, "traffic_accident_rate": 1.8,
            "mart_count": 95.0, "convenience_store_count": 28.0, "park_access": 5.0, "cultural_facility_count": 5.0,
            "public_wifi_count": 48.0, "cctv_digital_ratio": 91.0, "crime_rate": 2.9, "fire_safety_index": 93.0,
            "center_access": 3.0, "administrative_complaints": 87.0, "young_population_ratio": 22.5, "elderly_population_ratio": 6.0,
            "daily_floating_pop": 31.0, "weekend_floating_pop": 25.0
        }
    },
    {
        "district_id": "haemil",
        "name": "해밀동",
        "one_sentence_summary": "원사천 수변공원 및 유치원부터 고등학교까지 통합 교육복합 인프라를 갖춘 친환경 6생활권",
        "resident_rating": 4.7,
        "resident_reviews": [
            {"user": "초등 학부모", "text": "해밀초중고 통합 단지라 아이들이 도로 안 건너고 등교할 수 있어 정말 안심됩니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 6.10, "median_sale_price": 6.00, "sale_transaction_count_3m": 19,
            "avg_jeonse_price": 3.3, "jeonse_ratio": 54.1, "avg_monthly_deposit": 3000, "avg_monthly_rent": 85, "price_change_1y": 3.1
        },
        "transport": {
            "nearest_bus_stop_name": "해밀동 해밀마을 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 130,
            "nearest_brt_stop_name": "해밀동 BRT 정류장", "brt_walking_minutes": 4, "brt_distance_meters": 290,
            "brt_routes": ["B0", "B1", "B2"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 14, "to_osong_transit": 19, "to_daejeon_car": 33, "to_daejeon_transit": 43,
            "to_cheongju_airport_car": 32, "to_cheongju_airport_transit": 50
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 1, "sports_facilities": 5, "parks": 15, "public_parking": 8,
            "hospitals": 1, "pediatric_clinics": 2, "pharmacies": 7,
            "daycare_centers": 10, "kindergartens": 3, "elementary_schools": 1, "middle_schools": 1, "high_schools": 1, "academies": 20,
            "nearest_elementary_minutes": 2, "nearest_middle_minutes": 3
        },
        "demographics": {
            "youth_2030_ratio": 17.5, "youth_2030_percentile": 0.70,
            "weekday_population": 16.0, "weekend_population": 14.5, "weekend_weekday_ratio": 0.90
        },
        "safety": {
            "cctv_count_500m": 42, "streetlight_density_percentile": 0.30,
            "crime_3y_total": 21, "crimes_by_type": {"theft": 10, "violence": 7, "other": 4}, "pedestrian_accidents_3y": 0
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 8.5, "clinic_count": 35.0, "daycare_count": 20.0, "newborn_rate": 1.55,
            "school_count": 3.0, "academy_count": 80.0, "job_count": 1500.0, "employment_rate": 62.0,
            "housing_cost_ratio": 26.0, "apartment_ratio": 99.0, "bus_stop_access": 4.2, "traffic_accident_rate": 1.0,
            "mart_count": 65.0, "convenience_store_count": 14.0, "park_access": 3.5, "cultural_facility_count": 4.0,
            "public_wifi_count": 42.0, "cctv_digital_ratio": 90.0, "crime_rate": 1.9, "fire_safety_index": 92.0,
            "center_access": 3.5, "administrative_complaints": 88.0, "young_population_ratio": 17.5, "elderly_population_ratio": 5.8,
            "daily_floating_pop": 16.0, "weekend_floating_pop": 14.5
        }
    },
    {
        "district_id": "bangok",
        "name": "반곡동",
        "one_sentence_summary": "KDI 국책연구단지 및 세종국책연구기관이 집적된 조용하고 지적인 연구문화 주거단지",
        "resident_rating": 4.8,
        "resident_reviews": [
            {"user": "국책연구원 연구원", "text": "연구단지 걸어서 출퇴근하고 동네가 지적이고 조용해서 살기 편합니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 6.70, "median_sale_price": 6.55, "sale_transaction_count_3m": 24,
            "avg_jeonse_price": 3.7, "jeonse_ratio": 55.2, "avg_monthly_deposit": 3000, "avg_monthly_rent": 95, "price_change_1y": 3.4
        },
        "transport": {
            "nearest_bus_stop_name": "국책연구단지 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 120,
            "nearest_brt_stop_name": "반곡동 BRT 정류장", "brt_walking_minutes": 5, "brt_distance_meters": 350,
            "brt_routes": ["B0", "B1"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 24, "to_osong_transit": 30, "to_daejeon_car": 20, "to_daejeon_transit": 28,
            "to_cheongju_airport_car": 42, "to_cheongju_airport_transit": 65
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 4, "parks": 14, "public_parking": 15,
            "hospitals": 1, "pediatric_clinics": 2, "pharmacies": 10,
            "daycare_centers": 12, "kindergartens": 4, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 25,
            "nearest_elementary_minutes": 4, "nearest_middle_minutes": 6
        },
        "demographics": {
            "youth_2030_ratio": 23.5, "youth_2030_percentile": 0.35,
            "weekday_population": 26.0, "weekend_population": 19.0, "weekend_weekday_ratio": 0.73
        },
        "safety": {
            "cctv_count_500m": 55, "streetlight_density_percentile": 0.15,
            "crime_3y_total": 25, "crimes_by_type": {"theft": 12, "violence": 8, "other": 5}, "pedestrian_accidents_3y": 0
        },
        "future_development": [
            {
                "name": "세종 공동캠퍼스 개교 및 연구거점 조성",
                "category": "EDUCATION", "status": "EXPECTED_OPEN", "status_ko": "개교 예정",
                "expected_year": 2026, "distance_km": 1.0,
                "description": "서울대, 충남대, 한밭대 등 집적 공동캠퍼스 단지 조성",
                "source_name": "행정중심복합도시건설청", "source_date": "2026.01"
            }
        ],
        "raw_indicators": {
            "medical_access_time": 6.0, "clinic_count": 45.0, "daycare_count": 24.0, "newborn_rate": 1.30,
            "school_count": 4.0, "academy_count": 85.0, "job_count": 9500.0, "employment_rate": 76.0,
            "housing_cost_ratio": 28.0, "apartment_ratio": 97.0, "bus_stop_access": 4.0, "traffic_accident_rate": 1.2,
            "mart_count": 72.0, "convenience_store_count": 22.0, "park_access": 4.0, "cultural_facility_count": 8.0,
            "public_wifi_count": 55.0, "cctv_digital_ratio": 92.0, "crime_rate": 2.1, "fire_safety_index": 94.0,
            "center_access": 3.0, "administrative_complaints": 90.0, "young_population_ratio": 23.5, "elderly_population_ratio": 5.5,
            "daily_floating_pop": 26.0, "weekend_floating_pop": 19.0
        }
    },
    {
        "district_id": "jiphyeon",
        "name": "집현동",
        "one_sentence_summary": "세종테크노밸리 산학연 클러스터 및 세종공동캠퍼스가 집적된 신흥 산학융합 핵심 생활권",
        "resident_rating": 4.8,
        "resident_reviews": [
            {"user": "테크노밸리 연구원", "text": "세종테크노밸리 산단 출퇴근 5분 거리이고 신축 아파트 단지라 정주환경이 최고입니다.", "rating": 5},
            {"user": "신혼가구", "text": "공동캠퍼스와 대학가가 가까워서 동네가 젊고 쾌적해요.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 5.95, "median_sale_price": 5.85, "sale_transaction_count_3m": 33,
            "avg_jeonse_price": 3.3, "jeonse_ratio": 55.4, "avg_monthly_deposit": 3000, "avg_monthly_rent": 85, "price_change_1y": 3.6
        },
        "transport": {
            "nearest_bus_stop_name": "집현동 새나루마을 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 110,
            "nearest_brt_stop_name": "집현동 BRT 정류장", "brt_walking_minutes": 4, "brt_distance_meters": 280,
            "brt_routes": ["B0", "B1", "B4"], "brt_headway_min": 5, "brt_headway_max": 8,
            "to_osong_car": 23, "to_osong_transit": 29, "to_daejeon_car": 18, "to_daejeon_transit": 26,
            "to_cheongju_airport_car": 41, "to_cheongju_airport_transit": 62
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 4, "parks": 12, "public_parking": 14,
            "hospitals": 1, "pediatric_clinics": 2, "pharmacies": 9,
            "daycare_centers": 11, "kindergartens": 3, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 20,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 5
        },
        "demographics": {
            "youth_2030_ratio": 26.5, "youth_2030_percentile": 0.15,
            "weekday_population": 32.0, "weekend_population": 22.5, "weekend_weekday_ratio": 0.70
        },
        "safety": {
            "cctv_count_500m": 52, "streetlight_density_percentile": 0.15,
            "crime_3y_total": 20, "crimes_by_type": {"theft": 10, "violence": 6, "other": 4}, "pedestrian_accidents_3y": 0
        },
        "future_development": [
            {
                "name": "세종테크노밸리 2단계 바이오융합 단지 완공",
                "category": "JOB", "status": "CONSTRUCTION", "status_ko": "공사 중",
                "expected_year": 2026, "distance_km": 0.5,
                "description": "바이오 및 IT 첨단 기업 입주 진행",
                "source_name": "세종시 첨단산업과", "source_date": "2026.01"
            }
        ],
        "raw_indicators": {
            "medical_access_time": 6.2, "clinic_count": 48.0, "daycare_count": 22.0, "newborn_rate": 1.35,
            "school_count": 4.0, "academy_count": 75.0, "job_count": 11000.0, "employment_rate": 80.0,
            "housing_cost_ratio": 26.8, "apartment_ratio": 98.0, "bus_stop_access": 3.8, "traffic_accident_rate": 1.2,
            "mart_count": 75.0, "convenience_store_count": 25.0, "park_access": 4.2, "cultural_facility_count": 7.0,
            "public_wifi_count": 52.0, "cctv_digital_ratio": 93.0, "crime_rate": 2.0, "fire_safety_index": 95.0,
            "center_access": 3.2, "administrative_complaints": 91.0, "young_population_ratio": 26.5, "elderly_population_ratio": 5.0,
            "daily_floating_pop": 32.0, "weekend_floating_pop": 22.5
        }
    },
    {
        "district_id": "dajeong",
        "name": "다정동",
        "one_sentence_summary": "가온마을 신축 단지 중심의 대규모 아파트 타운과 쾌적한 보행 네트워크를 갖춘 생활권",
        "resident_rating": 4.6,
        "resident_reviews": [
            {"user": "신혼부부", "text": "단지가 신축이라 깔끔하고 조용하며 나성동 상권 걸어가기 편합니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 6.30, "median_sale_price": 6.20, "sale_transaction_count_3m": 28,
            "avg_jeonse_price": 3.4, "jeonse_ratio": 54.0, "avg_monthly_deposit": 3000, "avg_monthly_rent": 90, "price_change_1y": 3.0
        },
        "transport": {
            "nearest_bus_stop_name": "다정동 가온마을 정류장", "bus_stop_walking_minutes": 3, "bus_stop_distance_meters": 170,
            "nearest_brt_stop_name": "다정동 BRT 정류장", "brt_walking_minutes": 5, "brt_distance_meters": 360,
            "brt_routes": ["B0", "B1", "B2"], "brt_headway_min": 6, "brt_headway_max": 9,
            "to_osong_car": 19, "to_osong_transit": 25, "to_daejeon_car": 29, "to_daejeon_transit": 37,
            "to_cheongju_airport_car": 39, "to_cheongju_airport_transit": 58
        },
        "infrastructure": {
            "admin_centers": 1, "libraries": 2, "sports_facilities": 4, "parks": 13, "public_parking": 10,
            "hospitals": 1, "pediatric_clinics": 3, "pharmacies": 10,
            "daycare_centers": 14, "kindergartens": 5, "elementary_schools": 3, "middle_schools": 1, "high_schools": 1, "academies": 35,
            "nearest_elementary_minutes": 3, "nearest_middle_minutes": 5
        },
        "demographics": {
            "youth_2030_ratio": 20.0, "youth_2030_percentile": 0.52,
            "weekday_population": 20.0, "weekend_population": 17.8, "weekend_weekday_ratio": 0.89
        },
        "safety": {
            "cctv_count_500m": 45, "streetlight_density_percentile": 0.25,
            "crime_3y_total": 28, "crimes_by_type": {"theft": 14, "violence": 8, "other": 6}, "pedestrian_accidents_3y": 1
        },
        "future_development": [],
        "raw_indicators": {
            "medical_access_time": 7.5, "clinic_count": 48.0, "daycare_count": 28.0, "newborn_rate": 1.40,
            "school_count": 5.0, "academy_count": 125.0, "job_count": 2500.0, "employment_rate": 65.0,
            "housing_cost_ratio": 27.0, "apartment_ratio": 99.0, "bus_stop_access": 4.8, "traffic_accident_rate": 1.3,
            "mart_count": 78.0, "convenience_store_count": 20.0, "park_access": 4.5, "cultural_facility_count": 5.0,
            "public_wifi_count": 45.0, "cctv_digital_ratio": 87.0, "crime_rate": 2.4, "fire_safety_index": 91.0,
            "center_access": 4.5, "administrative_complaints": 84.0, "young_population_ratio": 20.0, "elderly_population_ratio": 6.2,
            "daily_floating_pop": 20.0, "weekend_floating_pop": 17.8
        }
    },
    {
        "district_id": "eojin",
        "name": "어진동",
        "one_sentence_summary": "정부세종청사 중앙 행정타운 및 세종호수공원·국립세종수목원이 인접한 쾌적한 프리미엄 생활권",
        "resident_rating": 4.9,
        "resident_reviews": [
            {"user": "중앙부처 공무원", "text": "청사까지 도보 5분 걸려서 출퇴근 스트레스가 0입니다.", "rating": 5},
            {"user": "신혼가구", "text": "집 앞이 바로 호수공원이라 매일 저녁 산책하기에 최상의 환경입니다.", "rating": 5}
        ],
        "real_estate": {
            "avg_sale_price": 7.80, "median_sale_price": 7.65, "sale_transaction_count_3m": 38,
            "avg_jeonse_price": 4.5, "jeonse_ratio": 57.6, "avg_monthly_deposit": 5000, "avg_monthly_rent": 120, "price_change_1y": 4.8
        },
        "transport": {
            "nearest_bus_stop_name": "정부세종청사 북측 정류장", "bus_stop_walking_minutes": 2, "bus_stop_distance_meters": 110,
            "nearest_brt_stop_name": "정부세종청사 북측 BRT", "brt_walking_minutes": 4, "brt_distance_meters": 280,
            "brt_routes": ["B0", "B1", "B2", "B3"], "brt_headway_min": 4, "brt_headway_max": 7,
            "to_osong_car": 15, "to_osong_transit": 20, "to_daejeon_car": 28, "to_daejeon_transit": 35,
            "to_cheongju_airport_car": 35, "to_cheongju_airport_transit": 50
        },
        "infrastructure": {
            "admin_centers": 2, "libraries": 4, "sports_facilities": 7, "parks": 18, "public_parking": 30,
            "hospitals": 2, "pediatric_clinics": 4, "pharmacies": 25,
            "daycare_centers": 10, "kindergartens": 3, "elementary_schools": 2, "middle_schools": 1, "high_schools": 1, "academies": 35,
            "nearest_elementary_minutes": 4, "nearest_middle_minutes": 6
        },
        "demographics": {
            "youth_2030_ratio": 28.5, "youth_2030_percentile": 0.10,
            "weekday_population": 52.0, "weekend_population": 38.0, "weekend_weekday_ratio": 0.73
        },
        "safety": {
            "cctv_count_500m": 82, "streetlight_density_percentile": 0.05,
            "crime_3y_total": 41, "crimes_by_type": {"theft": 19, "violence": 12, "other": 10}, "pedestrian_accidents_3y": 1
        },
        "future_development": [
            {
                "name": "국회 세종의사당 건립",
                "category": "PUBLIC", "status": "CONFIRMED", "status_ko": "추진 확정",
                "expected_year": 2030, "distance_km": 1.2,
                "description": "국회 세종 분원 건립에 따른 국정 중심지 도약",
                "source_name": "국회사무처 고시", "source_date": "2025.12"
            }
        ],
        "raw_indicators": {
            "medical_access_time": 4.0, "clinic_count": 92.0, "daycare_count": 18.0, "newborn_rate": 1.05,
            "school_count": 4.0, "academy_count": 110.0, "job_count": 16800.0, "employment_rate": 82.0,
            "housing_cost_ratio": 32.0, "apartment_ratio": 95.0, "bus_stop_access": 3.0, "traffic_accident_rate": 2.1,
            "mart_count": 95.0, "convenience_store_count": 45.0, "park_access": 2.5, "cultural_facility_count": 22.0,
            "public_wifi_count": 82.0, "cctv_digital_ratio": 96.0, "crime_rate": 3.2, "fire_safety_index": 98.0,
            "center_access": 2.5, "administrative_complaints": 95.0, "young_population_ratio": 28.5, "elderly_population_ratio": 5.2,
            "daily_floating_pop": 52.0, "weekend_floating_pop": 38.0
        }
    }
]

def get_min_max_bounds() -> Dict[str, Dict[str, float]]:
    bounds = {}
    for meta in INDICATOR_METADATA:
        ind_id = meta["indicator_id"]
        vals = [d["raw_indicators"][ind_id] for d in RAW_DISTRICT_DATA if ind_id in d["raw_indicators"]]
        if vals:
            bounds[ind_id] = {"min": min(vals), "max": max(vals)}
    return bounds

def normalize_indicator(value: float, min_val: float, max_val: float, higher_is_better: bool) -> float:
    if abs(max_val - min_val) < 1e-9:
        return 0.5
    norm = (value - min_val) / (max_val - min_val)
    if not higher_is_better:
        norm = 1.0 - norm
    return max(0.0, min(1.0, norm))

def compute_district_metrics(raw_data: List[Dict[str, Any]], custom_modifications: Dict[str, Dict[str, float]] = None) -> List[Dict[str, Any]]:
    bounds = get_min_max_bounds()
    meta_lookup = {m["indicator_id"]: m for m in INDICATOR_METADATA}
    processed_districts = []
    
    for dist in raw_data:
        d_id = dist["district_id"]
        raw_vals = copy.deepcopy(dist["raw_indicators"])
        
        domain_normalized_sums = {}
        domain_counts = {}
        
        for ind_id, val in raw_vals.items():
            if ind_id in meta_lookup:
                meta = meta_lookup[ind_id]
                dom = meta["domain"]
                b = bounds[ind_id]
                norm_val = normalize_indicator(val, b["min"], b["max"], meta["higher_is_better"])
                
                domain_normalized_sums[dom] = domain_normalized_sums.get(dom, 0.0) + norm_val
                domain_counts[dom] = domain_counts.get(dom, 0) + 1
        
        base_scores = {}
        for dom, total in domain_normalized_sums.items():
            count = domain_counts[dom]
            base_scores[dom] = total / count if count > 0 else 0.5
        
        all_base_domains = ["medical", "childcare", "education", "jobs", "housing", "transport", "convenience", "culture", "digital", "safety", "public_service", "demographic", "floating_pop"]
        for bd in all_base_domains:
            if bd not in base_scores:
                base_scores[bd] = 0.5
        
        if custom_modifications and d_id in custom_modifications:
            for sim_dom, val_offset in custom_modifications[d_id].items():
                if sim_dom in base_scores:
                    base_scores[sim_dom] = max(0.0, min(1.0, base_scores[sim_dom] + val_offset))

        young_ratio_raw = raw_vals.get("young_population_ratio", 15.0)
        elderly_ratio_raw = raw_vals.get("elderly_population_ratio", 8.0)
        
        b_young = bounds.get("young_population_ratio", {"min": 10.0, "max": 35.0})
        b_elderly = bounds.get("elderly_population_ratio", {"min": 4.0, "max": 32.0})
        
        norm_young = normalize_indicator(young_ratio_raw, b_young["min"], b_young["max"], True)
        norm_elderly = normalize_indicator(elderly_ratio_raw, b_elderly["min"], b_elderly["max"], True)
        
        base_scores["youth"] = (base_scores["jobs"] * 0.3 + base_scores["housing"] * 0.2 + base_scores["transport"] * 0.2 + base_scores["culture"] * 0.2 + norm_young * 0.1)
        base_scores["family"] = (base_scores["education"] * 0.3 + base_scores["childcare"] * 0.3 + base_scores["medical"] * 0.1 + base_scores["housing"] * 0.2 + base_scores["safety"] * 0.1)
        base_scores["elderly"] = (base_scores["medical"] * 0.3 + norm_elderly * 0.3 + base_scores["public_service"] * 0.2 + base_scores["safety"] * 0.2)
        
        metrics_100 = {k: round(v * 100, 1) for k, v in base_scores.items()}
        
        processed_districts.append({
            "district_id": d_id,
            "name": dist["name"],
            "one_sentence_summary": dist.get("one_sentence_summary", f"{dist['name']} 생활권"),
            "resident_rating": dist.get("resident_rating", 4.5),
            "resident_reviews": dist.get("resident_reviews", []),
            "metrics": metrics_100,
            "raw_indicators": raw_vals,
            "real_estate": dist.get("real_estate", {}),
            "transport": dist.get("transport", {}),
            "infrastructure": dist.get("infrastructure", {}),
            "demographics": dist.get("demographics", {}),
            "safety": dist.get("safety", {}),
            "future_development": dist.get("future_development", []),
            "data_status": "official"
        })
        
    return processed_districts

class DataRepository:
    def __init__(self):
        self._raw_data = RAW_DISTRICT_DATA
        self.indicator_metadata = INDICATOR_METADATA
        self.domain_labels = DOMAIN_LABELS
        self.data_source_meta = {
            "real_estate": "국토교통부 실거래가 공개시스템 (2026.08 기준)",
            "transport": "세종특별자치시 교통정보센터 / BIS (2026.08 기준)",
            "infrastructure": "행정안전부 지방행정인허가 및 공공데이터포털",
            "safety": "경찰청 치안통계 & 세종시 도시통합정보센터",
            "future_development": "세종특별자치시 도시기본계획 2030 및 국토교통부 발표자료"
        }
        
    def get_districts(self, custom_modifications: Dict[str, Dict[str, float]] = None) -> List[Dict[str, Any]]:
        return compute_district_metrics(self._raw_data, custom_modifications)

    def get_district_by_id(self, district_id: str, custom_modifications: Dict[str, Dict[str, float]] = None) -> Dict[str, Any]:
        districts = self.get_districts(custom_modifications)
        for d in districts:
            if d["district_id"] == district_id:
                return d
        return {}
        
    def get_indicator_metadata(self) -> List[Dict[str, Any]]:
        return self.indicator_metadata
