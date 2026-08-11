import { WeightConfig, UserProfile, DistrictRecommendation, DistrictDetail, RecommendResponse, SimulateRequest, SimulateResponse } from "../types";

const API_BASE_URL = "/api/v1";

export const SejongApi = {
  /**
   * Get district recommendations based on weights, persona, and user profile
   */
  async getRecommendations(
    weights: WeightConfig,
    persona?: string,
    userProfile?: UserProfile
  ): Promise<RecommendResponse> {
    const payload: any = {
      weights,
      persona: persona || null,
    };

    if (userProfile) {
      payload.user_profile = {
        occupancy_type: userProfile.occupancyType,
        max_purchase_budget: userProfile.maxPurchaseBudget,
        max_jeonse_budget: userProfile.maxJeonseBudget,
        max_deposit: userProfile.maxDeposit,
        max_monthly_rent: userProfile.maxMonthlyRent,
        commute_destination: userProfile.commuteDestination,
        commute_mode: userProfile.commuteMode,
        max_commute_minutes: userProfile.maxCommuteMinutes,
        is_commute_important: userProfile.isCommuteImportant ?? true,
        selected_priorities: userProfile.selectedPriorities || [],
        natural_language_prompt: userProfile.naturalLanguagePrompt || "",
      };
    }

    const response = await fetch(`${API_BASE_URL}/recommend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return await response.json();
  },

  /**
   * Get detail for a specific district
   */
  async getDistrictDetail(districtId: string): Promise<DistrictDetail> {
    const response = await fetch(`${API_BASE_URL}/districts/${districtId}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch district detail for ${districtId}`);
    }
    return await response.json();
  },

  /**
   * Run policy simulation
   */
  async simulateImprovement(request: SimulateRequest): Promise<SimulateResponse> {
    const response = await fetch(`${API_BASE_URL}/simulate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Simulation Failed: ${response.statusText}`);
    }

    return await response.json();
  },
};
