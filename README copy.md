# 세종생활핏 AI — Sejong LifeFit AI
## 세종특별자치시 AI 맞춤형 생활권 최적화 플랫폼

> **"세종에서, 나에게 가장 잘 맞는 동네는 어디일까요?"**
> 16개 생활환경 데이터를 다기준 의사결정 수리 모형(Weighted MCDM)과 코사인 유사도(Cosine Similarity)를 통해 정밀하게 분석하여 당신의 라이프스타일과 부합하는 최적의 생활권을 제안합니다.

---

## 1. 프로젝트 비전 및 의사결정 프레임워크
본 플랫폼은 단순 부동산 정보 탐색 서비스가 아닙니다. 개인의 거주 정주 우선순위와 지역 인프라 데이터를 대조하는 **개인화 정주 의사결정 플랫폼**이자, 정책 의사결정권자가 지역 정주 여건을 진단하고 가상 예산 시뮬레이션을 수행할 수 있는 **행정 의사결정 플랫폼**입니다.

### UX Flow
$$\text{DATA} \longrightarrow \text{ANALYSIS} \longrightarrow \text{EXPLANATION} \longrightarrow \text{DECISION}$$

---

## 2. 데이터 아키텍처 (Data Hierarchy)
원시 공공 지표(Raw Indicator)에서 최종 복합 지표(Composite Indicator)로 유기적으로 결합되는 파이프라인 구조를 가집니다.

```
[RAW INDICATOR]       (ex: 종합병원 접근시간, 의원/약국 수, 초중고교 수 등)
      ↓
[BASE DOMAIN SCORE]   (ex: medical, education, transport 등 13대 기초 도메인)
      ↓
[COMPOSITE INDICATOR] (ex: youth, family, elderly 등 3대 복합 생활형 도메인)
```

### 16개 분석 도메인 목록
- **medical** (의료) | **childcare** (출산·육아) | **education** (교육) | **jobs** (일자리)
- **housing** (주거) | **transport** (교통) | **convenience** (생활편의) | **culture** (문화·여가)
- **elderly** (고령자 생활) | **youth** (청년생활) | **family** (가족정주) | **digital** (디지털)
- **safety** (안전) | **public_service** (공공서비스) | **demographic** (인구구조) | **floating_pop** (생활인구)

---

## 3. 추천 알고리즘 및 수학적 정규화 모델

### A. Min-Max Scaling (정규화)
지표의 속성에 따라 정규화를 다르게 적용하여 스케일을 0.0 ~ 1.0으로 보정합니다.
- **Higher is Better (지표가 클수록 좋은 경우)**:
  $$x_{\text{normalized}} = \frac{x - x_{\text{min}}}{x_{\text{max}} - x_{\text{min}}}$$
- **Lower is Better (지표가 작을수록 좋은 경우, ex: 이동시간, 범죄율)**:
  $$x_{\text{normalized}} = 1 - \frac{x - x_{\text{min}}}{x_{\text{max}} - x_{\text{min}}}$$
- **Division by Zero 방어**: $x_{\text{max}} == x_{\text{min}}$ 일 경우 Neutral Fallback 값인 `0.5`를 일관되게 사용합니다.

### B. Cosine Similarity (라이프스타일 유사도)
사용자 가중치 벡터 $U = [u_1, u_2, ..., u_{16}]$와 지역 도메인 벡터 $D = [d_1, d_2, ..., d_{16}]$ 사이의 벡터각 유사성을 판별합니다.
$$\text{Cosine Similarity}(U, D) = \frac{U \cdot D}{\|U\| \|D\|}$$
*사용자 가중치가 모두 0일 경우, zero-vector DivisionError를 방어하기 위해 모든 가중치를 `0.5`로 동일 매핑하여 계산을 처리합니다.*

### C. Weighted MCDM (다기준 의사결정 모델)
가중 평균을 통한 속성 적합도를 산출합니다.
$$\text{Weighted MCDM} = \frac{\sum_{i=1}^{16} (d_i \times u_i)}{\sum_{i=1}^{16} u_i}$$

### D. Final Ensemble Score
두 점수를 가중 조합하여 최종 UI 점수(0~100)로 표시합니다. (가중치 상수는 백엔드 `settings.py`에서 관리)
$$\text{Final Score} = (0.35 \times \text{CosineSimilarity}) + (0.65 \times \text{WeightedMCDM})$$

### E. Deterministic Sorting (동점자 타이브레이커)
추천 순위가 동일할 경우, 다음 순서에 따라 결정론적으로 정렬을 보장합니다.
1. 최종 점수 (match_score) 내림차순
2. MCDM 점수 내림차순
3. 코사인 유사도 내림차순
4. 행정동 ID (district_id) 사전순 오름차순

---

## 4. 설명 및 Trade-Off 생성 엔진
단순 순위 표기를 넘어 사용자 조건과 지역 환경의 교집합을 설명합니다.
- **Contribution**: $u_i \times d_i$ 가 높은 상위 3대 항목을 추천 강점(Strengths)으로 제시하고 해당 항목의 백분위(Percentile)를 표기합니다.
- **Trade-Off**: 사용자 가중치가 높음에도 불구하고 지역 점수가 세종시 평균보다 다소 낮거나 취약한 영역 1~2개를 Trade-Off로 자동 선별하여 설명에 추가, 신뢰도를 높입니다.

---

## 5. API 규격 (API Schemas)

### 1. 추천 받기
- **POST** `/api/v1/recommend`
- **Request Body**:
  ```json
  {
    "persona_name": "2030 청년 1인가구",
    "weights": {
      "medical": 0.4,
      "childcare": 0.1,
      "education": 0.2,
      "jobs": 0.9,
      "housing": 0.8,
      "transport": 0.9,
      "convenience": 0.8,
      "culture": 0.7,
      "elderly": 0.1,
      "youth": 1.0,
      "family": 0.2,
      "digital": 0.6,
      "safety": 0.5,
      "public_service": 0.4,
      "demographic": 0.4,
      "floating_pop": 0.4
    }
  }
  ```
- **Response**:
  ```json
  {
    "persona_name": "2030 청년 1인가구",
    "recommendations": [
      {
        "rank": 1,
        "district_id": "naseong",
        "name": "나성동",
        "description": "일자리와 편리한 상권이 발달한 나성동 생활권",
        "match_score": 93.4,
        "similarity_pct": 95.8,
        "mcdm_score": 92.1,
        "metrics": { ... },
        "top_strengths": [
          { "domain": "jobs", "domain_ko": "일자리", "score": 92.0, "contribution": 0.828, "percentile": 5.0 }
        ],
        "weaknesses": [
          { "domain": "medical", "domain_ko": "의료", "score": 62.0, "contribution": 0.248, "percentile": 40.0 }
        ],
        "explanation": "..."
      }
    ]
  }
  ```

### 2. 가상 예산 지표 개선 시뮬레이션
- **POST** `/api/v1/simulate`
- **Request Body**:
  ```json
  {
    "district_id": "jochiwon",
    "target_domain": "transport",
    "improvement_pct": 20.0
  }
  ```
- **Response**:
  ```json
  {
    "district_id": "jochiwon",
    "name": "조치원읍",
    "target_domain": "transport",
    "original_score": 63.0,
    "simulated_score": 67.8,
    "change_score": 4.8
  }
  ```

---

## 6. 실행 및 배포 방법

### 로컬 환경 변수 설정
`backend/`와 `frontend/` 루트 디렉토리에 각각 `.env`를 생성합니다 (템플릿은 `.env.example` 참고).

### A. 통합 실행 방법 (권장 — 원클릭 구동기)
프로젝트 루트 디렉토리의 **`run.bat`** 파일을 더블 클릭하여 실행합니다.
- 백엔드 FastAPI 서버 구동, 프론트엔드 정적 파일 마운트, 웹브라우저 오픈이 자동으로 수행됩니다.
- 접속 주소: `http://localhost:8000`

### B. 개별 실행 방법 (개발용)

#### 1. Backend 실행
```bash
cd backend
.\venv\Scripts\activate
$env:PYTHONPATH="."
.\venv\Scripts\uvicorn app.main:app --port 8000 --reload
```

#### 2. Backend 테스트
```bash
.\venv\Scripts\pytest -o pythonpath=.
```

#### 3. Frontend 실행 (개발 핫리로딩용)
```bash
cd frontend
npm install
npm run dev
```

#### 4. Frontend 빌드 (정적 파일 추출)
```bash
npm run build
```
*Vite가 빌드한 정적 파일(`frontend/dist/`)은 백엔드에서 `/` 및 `/assets` 경로로 자동 마운팅되어 서빙됩니다.*

---

## 7. 향후 AI/ML 예측 모듈 확장 계획 (Next Extensions)
1. **인구 이동 예측 모델**: 정주 여건 지표 개선치에 따른 다가올 3개년 인구 유출입 시뮬레이터 구축.
2. **시계열 예측 연동**: 연도별 생활 환경 지표 추이를 LSTM 기반으로 예측하여 선제적 인프라 균형 배치 제안.
3. **LLM 설명력 고도화**: OpenAI/Gemini API와 연동해 추천 읍면동의 역사, 교통망 계획, 아파트 실거래가 트렌드를 엮어 더욱 신화적인 맞춤 리포트 자동 생성.
