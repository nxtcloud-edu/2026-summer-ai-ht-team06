import React, { useState, useEffect } from "react";
import { WeightConfig, UserProfile, DistrictRecommendation, RecommendResponse } from "./types";
import { DEFAULT_WEIGHTS, PersonaPreset } from "./constants";
import { SejongApi } from "./services/api";
import { Hero } from "./features/landing/Hero";
import { PersonaSelection } from "./features/persona/PersonaSelection";
import { PreferencePanel } from "./features/preferences/PreferencePanel";
import { RecommendationList } from "./features/recommendations/RecommendationList";
import { LifeFitMap } from "./features/map/LifeFitMap";
import { DistrictDrawer } from "./features/district-detail/DistrictDrawer";
import { DistrictCompareModal } from "./features/comparison/DistrictCompareModal";
import { OnboardingWizard } from "./features/onboarding/OnboardingWizard";
import { Sparkles } from "lucide-react";
import { LucideIcon } from "./components/LucideIcon";

export const App: React.FC = () => {
  const [weights, setWeights] = useState<WeightConfig>(DEFAULT_WEIGHTS);
  const [selectedPersona, setSelectedPersona] = useState<string | null>(null);
  
  // User Profile state (Budget + Commute + Natural Language Prompt)
  const [userProfile, setUserProfile] = useState<UserProfile>({
    occupancyType: "OWN",
    maxPurchaseBudget: 11.5,
    maxJeonseBudget: 3.5,
    maxDeposit: 3000,
    maxMonthlyRent: 70,
    commuteDestination: "정부세종청사 (1/2청사)",
    commuteMode: "ANY",
    maxCommuteMinutes: 30,
    isCommuteImportant: true,
    selectedPriorities: ["housing", "transport", "education"],
    naturalLanguagePrompt: "",
  });

  const [recommendResponse, setRecommendResponse] = useState<RecommendResponse | null>(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  // District Comparison tray (up to 3)
  const [compareList, setCompareList] = useState<DistrictRecommendation[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  // Real-time recalculation whenever weights, persona, or userProfile change
  useEffect(() => {
    setLoading(true);
    SejongApi.getRecommendations(weights, selectedPersona || undefined, userProfile)
      .then((data) => {
        setRecommendResponse(data);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        console.error("API error:", err);
        setError(null); // Clear error on retries
        setLoading(false);
      });
  }, [weights, selectedPersona, userProfile]);

  const handleWeightsChange = (newWeights: WeightConfig) => {
    setSelectedPersona(null); // Clear active persona to enforce custom slider weights immediately
    setWeights({ ...newWeights });
  };

  const handlePersonaSelect = (persona: PersonaPreset) => {
    setSelectedPersona(persona.id);
    setWeights(persona.weights);
  };

  const handleOnboardingComplete = (newProf: UserProfile, newW: WeightConfig) => {
    setUserProfile(newProf);
    setSelectedPersona(null);
    setWeights(newW);
    setIsOnboardingOpen(false);
  };

  const handleRemoveFromCompare = (districtId: string) => {
    setCompareList((prev) => prev.filter((d) => d.district_id !== districtId));
  };

  const allRecs = recommendResponse?.all_recommendations || [];
  const suitableRecs = recommendResponse?.suitable_recommendations || [];
  const slightlyOverRecs = recommendResponse?.slightly_over_budget_recommendations || [];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", color: "#0f172a", fontFamily: "'Pretendard', sans-serif" }}>
      {/* Onboarding Modal Wizard */}
      {isOnboardingOpen && (
        <OnboardingWizard
          isOpen={isOnboardingOpen}
          onComplete={handleOnboardingComplete}
          onClose={() => setIsOnboardingOpen(false)}
        />
      )}

      {/* Header Bar */}
      <header
        style={{
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #e2e8f0",
          position: "sticky",
          top: 0,
          zIndex: 1000,
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ fontSize: "24px" }}>👑</div>
          <div>
            <h1 style={{ fontSize: "20px", fontWeight: 800, margin: 0, color: "#0f172a" }}>
              세종생활핏 AI
            </h1>
            <div style={{ fontSize: "11px", color: "#0284c7", fontWeight: 700 }}>
              세종특별자치시 AI 맞춤형 생활권 최적화 플랫폼 (15개 대표 읍면동)
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsOnboardingOpen(true)}
          style={{
            padding: "8px 16px",
            borderRadius: "10px",
            border: "1px solid #0284c7",
            background: "#f0f9ff",
            color: "#0284c7",
            fontWeight: 800,
            fontSize: "13px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <Sparkles size={16} />
          맞춤 진단 재설정 (온보딩)
        </button>
      </header>

      {/* Hero Section */}
      <Hero suitableCount={suitableRecs.length} totalCount={allRecs.length} />

      {/* Main Container */}
      <main style={{ maxWidth: "1400px", margin: "0 auto", padding: "32px 24px" }}>
        {/* Persona Selector Row */}
        <div style={{ marginBottom: "36px" }}>
          <PersonaSelection
            selectedPersonaId={selectedPersona}
            onSelectPersona={handlePersonaSelect}
            onCustomClick={() => setSelectedPersona(null)}
          />
        </div>

        {/* 2-Column Responsive Workspace */}
        <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "28px", alignItems: "start" }}>
          {/* Left Panel: Preferences & Profile (With Smooth Scrollbar) */}
          <aside
            className="custom-scrollbar"
            style={{
              position: "sticky",
              top: "90px",
              maxHeight: "calc(100vh - 110px)",
              overflowY: "auto",
              paddingRight: "6px",
              borderRadius: "16px",
            }}
          >
            <PreferencePanel
              weights={weights}
              onChange={handleWeightsChange}
              userProfile={userProfile}
              onProfileChange={(prof) => setUserProfile({ ...prof })}
              selectedPersona={selectedPersona}
            />
          </aside>

          {/* Right Panel: Map & Recommendation List */}
          <section style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            {/* Interactive Map Header Box */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "16px",
                padding: "20px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 18px rgba(0, 0, 0, 0.04)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <LucideIcon name="MapPin" size={20} color="#0284c7" />
                  <h2 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    세종시 15개 읍면동 공간 지형도 (전역 노출)
                  </h2>
                </div>
                <span style={{ fontSize: "12px", color: "#64748b" }}>마커 클릭 시 상세 분석</span>
              </div>

              <LifeFitMap
                recommendations={allRecs}
                selectedDistrictId={selectedDistrictId}
                onSelectDistrict={(id) => setSelectedDistrictId(id)}
              />
            </div>

            {/* Error Message Display */}
            {error && (
              <div style={{ padding: "16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", color: "#dc2626", fontWeight: 700, textAlign: "center" }}>
                {error}
              </div>
            )}

            {/* Recommendation Cards List */}
            <RecommendationList
              suitableRecommendations={suitableRecs}
              slightlyOverBudgetRecommendations={slightlyOverRecs}
              allRecommendations={allRecs}
              onSelectDistrict={(id) => setSelectedDistrictId(id)}
              userProfile={userProfile}
            />
          </section>
        </div>
      </main>

      {/* District Detail Drawer */}
      {selectedDistrictId && (
        <DistrictDrawer
          districtId={selectedDistrictId}
          onClose={() => setSelectedDistrictId(null)}
          userProfile={userProfile}
        />
      )}

      {/* Comparison Drawer/Modal */}
      {isCompareOpen && (
        <DistrictCompareModal
          districts={compareList}
          onClose={() => setIsCompareOpen(false)}
          onRemove={handleRemoveFromCompare}
        />
      )}

      {/* Fixed Comparison Floating Bar */}
      {compareList.length > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 900,
            background: "#0f172a",
            color: "#ffffff",
            padding: "14px 22px",
            borderRadius: "50px",
            boxShadow: "0 10px 25px rgba(15, 23, 42, 0.4)",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 700 }}>
            ⚖️ 비교함 ({compareList.length}/3)
          </span>
          <button
            onClick={() => setIsCompareOpen(true)}
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              background: "#0284c7",
              color: "#ffffff",
              border: "none",
              fontWeight: 800,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            비교 리포트 열기
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
