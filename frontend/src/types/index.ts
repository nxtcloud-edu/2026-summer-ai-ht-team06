export type OccupancyType = "OWN" | "JEONSE" | "RENT";
export type CommuteMode = "ANY" | "CAR" | "TRANSIT";

export interface UserProfile {
  occupancyType: OccupancyType;
  maxPurchaseBudget: number; // 억원
  maxJeonseBudget: number; // 억원
  maxDeposit: number; // 만원
  maxMonthlyRent: number; // 만원
  
  commuteDestination: string;
  commuteMode: CommuteMode;
  maxCommuteMinutes: number;
  isCommuteImportant?: boolean;
  
  selectedPriorities?: string[];
  naturalLanguagePrompt?: string;
}

export interface WeightConfig {
  medical: number;
  childcare: number;
  education: number;
  jobs: number;
  housing: number;
  transport: number;
  convenience: number;
  culture: number;
  elderly: number;
  youth: number;
  family: number;
  digital: number;
  safety: number;
  public_service: number;
  demographic: number;
  floating_pop: number;
}

export interface ResidentReview {
  user: string;
  text: string;
  rating: number;
}

export interface BudgetStatus {
  is_suitable: boolean;
  is_slightly_over: boolean;
  diff_amount_text: string;
  status_text: string;
}

export interface PersonaWarning {
  type: string;
  title: string;
  evidence: string;
  text: string;
}

export interface DistrictRecommendation {
  district_id: string;
  rank: number;
  name: string;
  match_score: number;
  mcdm_score: number;
  cosine_similarity: number;
  one_sentence_summary: string;
  description?: string;
  resident_rating?: number;
  resident_reviews?: ResidentReview[];
  explanation: string;
  grounded_reasons: string[];
  persona_warnings: PersonaWarning[];
  budget_status?: BudgetStatus;
  real_estate?: any;
  transport?: any;
  infrastructure?: any;
  demographics?: any;
  safety?: any;
}

export interface RecommendResponse {
  total_count: number;
  suitable_recommendations: DistrictRecommendation[];
  slightly_over_budget_recommendations: DistrictRecommendation[];
  all_recommendations: DistrictRecommendation[];
  user_profile_summary: any;
}

export interface DistrictDetail extends DistrictRecommendation {
  data_source_meta?: any;
  raw_indicators?: any;
  future_development?: any[];
}

export interface SimulateRequest {
  district_id: string;
  target_domain: string;
  improvement_pct: number;
}

export interface SimulateResponse {
  district_id: string;
  name: string;
  target_domain: string;
  original_score: number;
  simulated_score: number;
  change_score: number;
}
