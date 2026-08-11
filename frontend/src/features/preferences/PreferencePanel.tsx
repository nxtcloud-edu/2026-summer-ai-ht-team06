import React, { useState, useEffect } from "react";
import { WeightConfig, UserProfile, OccupancyType } from "../../types";
import { DOMAIN_GROUPS, DOMAIN_DETAILS } from "../../constants";
import { LucideIcon } from "../../components/LucideIcon";

interface PreferencePanelProps {
  weights: WeightConfig;
  onChange: (newWeights: WeightConfig) => void;
  userProfile: UserProfile;
  onProfileChange: (newProfile: UserProfile) => void;
  selectedPersona?: string | null;
}

export const PreferencePanel: React.FC<PreferencePanelProps> = ({
  weights,
  onChange,
  userProfile,
  onProfileChange,
  selectedPersona,
}) => {
  const [localWeights, setLocalWeights] = useState<WeightConfig>({ ...weights });

  useEffect(() => {
    setLocalWeights({ ...weights });
  }, [weights]);

  // Expand ALL 5 groups by default so all 16 indicators are immediately visible!
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "생활 기반": true,
    "성장·가족": true,
    "사회·경제": true,
    "건강·안전": true,
    "문화·공공": true,
  });

  const handleSliderChange = (domainKey: keyof WeightConfig, value: number) => {
    const updated = { ...localWeights, [domainKey]: value };
    setLocalWeights(updated);
    onChange(updated);
  };

  const toggleGroup = (groupName: string) => {
    setOpenGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  const handleOccupancyChange = (type: OccupancyType) => {
    onProfileChange({ ...userProfile, occupancyType: type });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* SECTION 1: 주거 형태 & 예산 (Budget Hard Filter) */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "20px",
          border: "1px solid #cbd5e1",
          boxShadow: "0 4px 18px rgba(0, 0, 0, 0.05)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
          <LucideIcon name="Wallet" size={20} color="#0284c7" />
          <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
            주거 형태 & 예산 설정 (Hard Filter)
          </h3>
        </div>

        {/* Occupancy Type Tabs */}
        <div style={{ display: "flex", gap: "6px", marginBottom: "16px", background: "#f1f5f9", padding: "4px", borderRadius: "10px", border: "1px solid #cbd5e1" }}>
          {(["OWN", "JEONSE", "RENT"] as OccupancyType[]).map((type) => {
            const labels = { OWN: "매매", JEONSE: "전세", RENT: "월세" };
            const isActive = userProfile.occupancyType === type;
            return (
              <button
                key={type}
                onClick={() => handleOccupancyChange(type)}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "none",
                  background: isActive ? "#0284c7" : "transparent",
                  color: isActive ? "#ffffff" : "#475569",
                  fontWeight: isActive ? 800 : 600,
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                {labels[type]}
              </button>
            );
          })}
        </div>

        {/* Budget Inputs per Occupancy Type */}
        {userProfile.occupancyType === "OWN" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b" }}>최대 매매 예산</span>
              <span style={{ fontSize: "16px", fontWeight: 900, color: "#0284c7" }}>
                {userProfile.maxPurchaseBudget}억원
              </span>
            </div>
            <input
              type="range"
              min={2.0}
              max={15.0}
              step={0.5}
              value={userProfile.maxPurchaseBudget}
              onChange={(e) => onProfileChange({ ...userProfile, maxPurchaseBudget: parseFloat(e.target.value) })}
              style={{ width: "100%", accentColor: "#0284c7", cursor: "pointer", height: "6px" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#64748b", marginTop: "2px", fontWeight: 600 }}>
              <span>2억원</span>
              <span>8억원</span>
              <span>15억원</span>
            </div>
          </div>
        )}

        {userProfile.occupancyType === "JEONSE" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b" }}>최대 전세 보증금</span>
              <span style={{ fontSize: "16px", fontWeight: 900, color: "#0284c7" }}>
                {userProfile.maxJeonseBudget}억원
              </span>
            </div>
            <input
              type="range"
              min={1.0}
              max={8.0}
              step={0.25}
              value={userProfile.maxJeonseBudget}
              onChange={(e) => onProfileChange({ ...userProfile, maxJeonseBudget: parseFloat(e.target.value) })}
              style={{ width: "100%", accentColor: "#0284c7", cursor: "pointer", height: "6px" }}
            />
          </div>
        )}

        {userProfile.occupancyType === "RENT" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b" }}>최대 보증금</span>
                <span style={{ fontSize: "15px", fontWeight: 900, color: "#0284c7" }}>{userProfile.maxDeposit}만원</span>
              </div>
              <input
                type="range"
                min={500}
                max={10000}
                step={500}
                value={userProfile.maxDeposit}
                onChange={(e) => onProfileChange({ ...userProfile, maxDeposit: parseInt(e.target.value) })}
                style={{ width: "100%", accentColor: "#0284c7" }}
              />
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b" }}>최대 월세</span>
                <span style={{ fontSize: "15px", fontWeight: 900, color: "#0284c7" }}>{userProfile.maxMonthlyRent}만원</span>
              </div>
              <input
                type="range"
                min={30}
                max={200}
                step={5}
                value={userProfile.maxMonthlyRent}
                onChange={(e) => onProfileChange({ ...userProfile, maxMonthlyRent: parseInt(e.target.value) })}
                style={{ width: "100%", accentColor: "#0284c7" }}
              />
            </div>
          </div>
        )}

        <div style={{ fontSize: "12px", color: "#0369a1", marginTop: "12px", background: "#e0f2fe", padding: "10px 12px", borderRadius: "8px", borderLeft: "4px solid #0284c7", fontWeight: 600 }}>
          💡 입력한 예산 범위 안에서 실제 거래 가능한 생활권을 우선 추천합니다.
        </div>
      </div>

      {/* SECTION 2: 출퇴근 조건 (Commute Profile) */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "20px",
          border: "1px solid #cbd5e1",
          boxShadow: "0 4px 18px rgba(0, 0, 0, 0.05)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
          <LucideIcon name="Navigation" size={20} color="#0284c7" />
          <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
            출퇴근 조건 설정
          </h3>
        </div>

        {/* Destination Dropdown */}
        <div style={{ marginBottom: "14px" }}>
          <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
            주요 출퇴근 목적지
          </label>
          <select
            value={userProfile.commuteDestination}
            onChange={(e) => onProfileChange({ ...userProfile, commuteDestination: e.target.value })}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: "8px",
              background: "#ffffff",
              border: "1.5px solid #0284c7",
              color: "#0f172a",
              fontSize: "14px",
              fontWeight: 700,
              outline: "none",
            }}
          >
            <option value="정부세종청사 (1/2청사)">🏢 정부세종청사 (1/2청사)</option>
            <option value="세종시청 / 남측행정타운">🏛️ 세종시청 / 남측행정타운</option>
            <option value="국책연구단지 (반곡동)">🔬 국책연구단지 (반곡동)</option>
            <option value="세종테크노밸리 (집현동)">💻 세종테크노밸리 (집현동)</option>
            <option value="대전 둔산 / 시청">🌆 대전 둔산 / 시청</option>
            <option value="대전 대덕연구개발특구">🧪 대전 대덕연구개발특구</option>
            <option value="대전역 KTX">🚅 대전역 KTX</option>
            <option value="오송역 KTX">🚄 오송역 KTX</option>
            <option value="충남대학교병원 (도담동)">🏥 충남대학교병원 (도담동)</option>
            <option value="조치원역 / 원도심">🚉 조치원역 / 원도심</option>
          </select>
        </div>

        {/* Commute Mode Buttons */}
        <div style={{ marginBottom: "14px" }}>
          <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
            교통수단
          </label>
          <div style={{ display: "flex", gap: "6px" }}>
            {[
              { id: "ANY", label: "상관없음" },
              { id: "CAR", label: "자차" },
              { id: "TRANSIT", label: "BRT/대중교통" },
            ].map((m) => {
              const isActive = userProfile.commuteMode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => onProfileChange({ ...userProfile, commuteMode: m.id as any })}
                  style={{
                    flex: 1,
                    padding: "8px",
                    borderRadius: "8px",
                    border: isActive ? "2px solid #0284c7" : "1px solid #cbd5e1",
                    background: isActive ? "#0284c7" : "#f8fafc",
                    color: isActive ? "#ffffff" : "#334155",
                    fontSize: "13px",
                    fontWeight: isActive ? 800 : 600,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Max Commute Time Selection */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
            허용 편도 출퇴근 시간
          </label>
          <div style={{ display: "flex", gap: "6px" }}>
            {[20, 30, 40, 60].map((mins) => {
              const isActive = userProfile.maxCommuteMinutes === mins;
              return (
                <button
                  key={mins}
                  onClick={() => onProfileChange({ ...userProfile, maxCommuteMinutes: mins })}
                  style={{
                    flex: 1,
                    padding: "8px",
                    borderRadius: "8px",
                    border: isActive ? "2px solid #0284c7" : "1px solid #cbd5e1",
                    background: isActive ? "#0284c7" : "#f8fafc",
                    color: isActive ? "#ffffff" : "#334155",
                    fontSize: "13px",
                    fontWeight: isActive ? 800 : 600,
                    cursor: "pointer",
                  }}
                >
                  {mins}분 이내
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 3: 16개 생활환경 가중치 슬라이더 (HIGH-CONTRAST EXPANDED DESIGN) */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "20px",
          border: "2px solid #0284c7",
          boxShadow: "0 6px 20px rgba(2, 132, 199, 0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px", borderBottom: "2px solid #e0f2fe", paddingBottom: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ background: "#0284c7", borderRadius: "8px", padding: "6px", display: "flex" }}>
              <LucideIcon name="Sliders" size={20} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: "17px", fontWeight: 900, color: "#0f172a", margin: 0 }}>
                생활환경 우선순위 (16개 지표)
              </h3>
              <div style={{ fontSize: "12px", color: "#0284c7", fontWeight: 700 }}>
                슬라이더 조절 시 15개 읍면동 랭킹이 즉시 재계산됩니다
              </div>
            </div>
          </div>
        </div>

        {DOMAIN_GROUPS.map((group) => {
          const isOpen = openGroups[group.title] ?? true;
          return (
            <div key={group.title} style={{ marginBottom: "16px", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "12px", background: "#f8fafc" }}>
              <div
                onClick={() => toggleGroup(group.title)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  padding: "4px 0",
                  color: "#0f172a",
                  fontWeight: 800,
                  fontSize: "15px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#0284c7" }}></span>
                  <span>{group.title}</span>
                </div>
                <LucideIcon name={isOpen ? "ChevronUp" : "ChevronDown"} size={18} color="#0284c7" />
              </div>

              {isOpen && (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
                  {group.domains.map((domainKey) => {
                    const detail = DOMAIN_DETAILS[domainKey];
                    const val = localWeights[domainKey] ?? 0.5;
                    const scorePct = Math.round(val * 100);

                    return (
                      <div
                        key={domainKey}
                        style={{
                          background: "#ffffff",
                          padding: "12px 14px",
                          borderRadius: "10px",
                          border: "1.5px solid #cbd5e1",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div style={{ background: "#f0f9ff", borderRadius: "6px", padding: "4px", display: "flex" }}>
                              <LucideIcon name={detail.icon} size={18} color="#0284c7" />
                            </div>
                            <span style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a" }}>{detail.name_ko}</span>
                          </div>
                          <span
                            style={{
                              fontSize: "13px",
                              fontWeight: 900,
                              background: scorePct >= 70 ? "#0284c7" : "#e2e8f0",
                              color: scorePct >= 70 ? "#ffffff" : "#334155",
                              padding: "3px 10px",
                              borderRadius: "12px",
                              transition: "all 0.2s ease",
                            }}
                          >
                            {scorePct}점
                          </span>
                        </div>

                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={val}
                          onChange={(e) => handleSliderChange(domainKey, parseFloat(e.target.value))}
                          style={{ width: "100%", accentColor: "#0284c7", cursor: "pointer", height: "6px" }}
                        />
                        <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px", fontWeight: 500 }}>{detail.desc}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
