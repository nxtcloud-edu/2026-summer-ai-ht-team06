import React, { useState } from "react";
import { DistrictRecommendation, UserProfile } from "../../types";
import { LucideIcon } from "../../components/LucideIcon";
import { Star, MessageSquare } from "lucide-react";

interface RecommendationListProps {
  suitableRecommendations: DistrictRecommendation[];
  slightlyOverBudgetRecommendations: DistrictRecommendation[];
  allRecommendations: DistrictRecommendation[];
  onSelectDistrict: (districtId: string) => void;
  onCompareSelect?: (district: DistrictRecommendation) => void;
  userProfile?: UserProfile;
}

export const RecommendationList: React.FC<RecommendationListProps> = ({
  suitableRecommendations,
  slightlyOverBudgetRecommendations,
  allRecommendations,
  onSelectDistrict,
  onCompareSelect,
  userProfile,
}) => {
  const [activeTab, setActiveTab] = useState<"SUITABLE" | "SLIGHTLY_OVER" | "ALL">("SUITABLE");

  const displayList =
    activeTab === "SUITABLE"
      ? suitableRecommendations.length > 0 ? suitableRecommendations : allRecommendations
      : activeTab === "SLIGHTLY_OVER"
      ? slightlyOverBudgetRecommendations
      : allRecommendations;

  const commuteMode = userProfile?.commuteMode || "ANY";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Category Tabs */}
      <div style={{ display: "flex", gap: "10px", background: "#ffffff", padding: "6px", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
        <button
          onClick={() => setActiveTab("SUITABLE")}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: activeTab === "SUITABLE" ? "#0284c7" : "transparent",
            color: activeTab === "SUITABLE" ? "#ffffff" : "#475569",
            fontWeight: activeTab === "SUITABLE" ? 700 : 600,
            fontSize: "14px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            transition: "all 0.2s ease",
          }}
        >
          <span>🎯 예산 적합 추천</span>
          <span style={{ fontSize: "12px", background: activeTab === "SUITABLE" ? "rgba(255,255,255,0.25)" : "#e2e8f0", color: activeTab === "SUITABLE" ? "#ffffff" : "#0f172a", padding: "2px 8px", borderRadius: "10px", fontWeight: 700 }}>
            {suitableRecommendations.length}
          </span>
        </button>

        {slightlyOverBudgetRecommendations.length > 0 && (
          <button
            onClick={() => setActiveTab("SLIGHTLY_OVER")}
            style={{
              flex: 1,
              padding: "10px 14px",
              borderRadius: "8px",
              border: "none",
              background: activeTab === "SLIGHTLY_OVER" ? "#d97706" : "transparent",
              color: activeTab === "SLIGHTLY_OVER" ? "#ffffff" : "#475569",
              fontWeight: activeTab === "SLIGHTLY_OVER" ? 700 : 600,
              fontSize: "14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              transition: "all 0.2s ease",
            }}
          >
            <span>💡 예산 +10% 이내</span>
            <span style={{ fontSize: "12px", background: activeTab === "SLIGHTLY_OVER" ? "rgba(255,255,255,0.25)" : "#e2e8f0", color: activeTab === "SLIGHTLY_OVER" ? "#ffffff" : "#475569", padding: "2px 8px", borderRadius: "10px", fontWeight: 700 }}>
              {slightlyOverBudgetRecommendations.length}
            </span>
          </button>
        )}

        <button
          onClick={() => setActiveTab("ALL")}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "8px",
            border: "none",
            background: activeTab === "ALL" ? "#334155" : "transparent",
            color: activeTab === "ALL" ? "#ffffff" : "#475569",
            fontWeight: activeTab === "ALL" ? 700 : 600,
            fontSize: "14px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            transition: "all 0.2s ease",
          }}
        >
          <span>전체 세종 생활권 ({allRecommendations.length})</span>
        </button>
      </div>

      {/* Recommendation Cards */}
      {displayList.map((rec) => {
        const isSuitable = rec.budget_status?.is_suitable ?? true;
        const isSlightlyOver = rec.budget_status?.is_slightly_over ?? false;
        const rating = rec.resident_rating || 4.6;
        const reviews = rec.resident_reviews || [];

        return (
          <div
            key={rec.district_id}
            onClick={() => onSelectDistrict(rec.district_id)}
            style={{
              background: "#ffffff",
              borderRadius: "18px",
              padding: "24px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)",
              cursor: "pointer",
              transition: "transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
              position: "relative",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#0284c7";
              e.currentTarget.style.boxShadow = "0 14px 30px -5px rgba(2, 132, 199, 0.12)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.boxShadow = "0 10px 25px -5px rgba(0, 0, 0, 0.05)";
            }}
          >
            {/* Header: Rank + Name + Resident Rating + Budget Badge */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span
                    style={{
                      background: rec.rank === 1 ? "linear-gradient(135deg, #f59e0b, #d97706)" : "#0f172a",
                      color: "#ffffff",
                      fontSize: "13px",
                      fontWeight: 800,
                      padding: "3px 9px",
                      borderRadius: "6px",
                    }}
                  >
                    RANK {rec.rank}
                  </span>
                  <h3 style={{ fontSize: "22px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    {rec.name}
                  </h3>

                  {/* Resident Rating Badge */}
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", background: "#fffbeb", padding: "3px 8px", borderRadius: "6px", border: "1px solid #fde68a" }}>
                    <Star size={14} color="#d97706" fill="#d97706" />
                    <span style={{ fontSize: "12px", fontWeight: 800, color: "#d97706" }}>{rating}</span>
                  </div>

                  {/* Budget Status Badge */}
                  {isSuitable ? (
                    <span style={{ fontSize: "12px", background: "#ecfdf5", color: "#059669", padding: "4px 10px", borderRadius: "6px", fontWeight: 700, border: "1px solid #a7f3d0" }}>
                      ✓ 예산 안쪽
                    </span>
                  ) : isSlightlyOver ? (
                    <span style={{ fontSize: "12px", background: "#fffbeb", color: "#d97706", padding: "4px 10px", borderRadius: "6px", fontWeight: 700, border: "1px solid #fde68a" }}>
                      ▲ 예산 +10% 이내
                    </span>
                  ) : (
                    <span style={{ fontSize: "12px", background: "#fef2f2", color: "#dc2626", padding: "4px 10px", borderRadius: "6px", fontWeight: 700, border: "1px solid #fecaca" }}>
                      ✕ 예산 초과
                    </span>
                  )}
                </div>
                <div style={{ fontSize: "14px", color: "#475569", marginTop: "6px", fontWeight: 500 }}>
                  {rec.one_sentence_summary}
                </div>
              </div>

              {/* Match Score */}
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "24px", fontWeight: 900, color: "#0284c7" }}>
                  {rec.match_score}%
                </div>
                <div style={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>MATCH</div>
              </div>
            </div>

            {/* TAILORED DECISION TILES (Only relevant details) */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", margin: "16px 0", background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              {/* Tile 1: Real Estate Price */}
              <div>
                <div style={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>최근 실거래가 시세</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a" }}>
                  {rec.real_estate?.avg_sale_price ? `${rec.real_estate.avg_sale_price}억원` : "정보 준비중"}
                </div>
                <div style={{ fontSize: "11px", color: "#0284c7", fontWeight: 600 }}>
                  {rec.budget_status?.diff_amount_text || ""}
                </div>
              </div>

              {/* Tile 2: Tailored Commute Info (Filtered by Transit Choice) */}
              {commuteMode !== "CAR" && (
                <div>
                  <div style={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>BRT 대중교통 통근</div>
                  <div style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a" }}>
                    도보 {rec.transport?.brt_walking_minutes || 5}분 (BRT {rec.transport?.commute_minutes_transit || 22}분)
                  </div>
                  <div style={{ fontSize: "11px", color: "#475569" }}>
                    배차 {rec.transport?.brt_headway_min}~{rec.transport?.brt_headway_max}분 간격
                  </div>
                </div>
              )}

              {commuteMode !== "TRANSIT" && (
                <div>
                  <div style={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>자차 통근 소요</div>
                  <div style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a" }}>
                    자차 {rec.transport?.commute_minutes_car || 15}분 ({userProfile?.commuteDestination || "정부청사"})
                  </div>
                  <div style={{ fontSize: "11px", color: "#059669", fontWeight: 600 }}>
                    {rec.transport?.commute_satisfied ? "✓ 목표 소요시간 충족" : "⚠️ 소요시간 주의"}
                  </div>
                </div>
              )}

              {/* Tile 3: Key Infrastructure Highlight */}
              <div>
                <div style={{ fontSize: "11px", color: "#64748b", fontWeight: 700 }}>핵심 생활 인프라</div>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a", marginTop: "2px" }}>
                  🌳 공원 {rec.infrastructure?.parks || 10}개 · 🏥 소아과 {rec.infrastructure?.pediatric_clinics || 2}개
                </div>
                <div style={{ fontSize: "11px", color: "#475569" }}>
                  📚 학원 {rec.infrastructure?.academies || 30}개소 (반경 1.5km)
                </div>
              </div>
            </div>

            {/* Resident Review Highlight Box */}
            {reviews.length > 0 && (
              <div style={{ background: "#f8fafc", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
                <MessageSquare size={16} color="#0284c7" />
                <div style={{ fontSize: "12px", color: "#334155", fontWeight: 500 }}>
                  <span style={{ fontWeight: 800, color: "#0f172a", marginRight: "6px" }}>실제 거주자 후기 ({reviews[0].user}):</span>
                  "{reviews[0].text}"
                </div>
              </div>
            )}

            {/* Explanation Reasons */}
            <div style={{ background: "#f0f9ff", padding: "12px 14px", borderRadius: "10px", borderLeft: "4px solid #0284c7" }}>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "#0284c7", marginRight: "8px" }}>나에게 맞는 맞춤 이유</span>
              <span style={{ fontSize: "13px", color: "#334155", fontWeight: 500, lineHeight: 1.5 }}>{rec.explanation}</span>
            </div>

            {/* Footer Action */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #f1f5f9" }}>
              {onCompareSelect && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCompareSelect(rec);
                  }}
                  style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", color: "#334155", padding: "6px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                >
                  ⚖️ 비교함에 담기
                </button>
              )}

              <div style={{ fontSize: "13px", fontWeight: 800, color: "#0284c7", display: "flex", alignItems: "center", gap: "4px", marginLeft: "auto" }}>
                <span>심층 정주 분석 및 주민 후기 보기</span>
                <LucideIcon name="ArrowRight" size={16} color="#0284c7" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
