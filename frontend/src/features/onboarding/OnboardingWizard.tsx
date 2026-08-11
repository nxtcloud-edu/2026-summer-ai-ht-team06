import React, { useState } from "react";
import { UserProfile, WeightConfig, OccupancyType } from "../../types";
import { DEFAULT_WEIGHTS } from "../../constants";
import { LucideIcon } from "../../components/LucideIcon";
import { Sparkles, Check, ArrowRight, ShieldCheck, Heart, MapPin, Building, Car, Bus } from "lucide-react";

interface OnboardingWizardProps {
  isOpen: boolean;
  onComplete: (userProfile: UserProfile, weights: WeightConfig) => void;
  onClose: () => void;
}

const PRIORITY_OPTIONS = [
  { id: "housing", label: "주거비 / 예산 적합성", icon: "Wallet", domain: "housing" },
  { id: "transport", label: "출퇴근 & 대중교통", icon: "Navigation", domain: "transport" },
  { id: "education", label: "학군 & 학원가 인프라", icon: "GraduationCap", domain: "education" },
  { id: "medical", label: "소아과 & 병원 접근성", icon: "Hospital", domain: "medical" },
  { id: "culture", label: "공원 & 쾌적한 녹지", icon: "Trees", domain: "culture" },
  { id: "safety", label: "치안 & 보행자 안전", icon: "Shield", domain: "safety" },
  { id: "convenience", label: "대형마트 & 상권 밀집", icon: "ShoppingBag", domain: "convenience" },
  { id: "jobs", label: "일자리 & 청년 인프라", icon: "Briefcase", domain: "jobs" },
];

const DESTINATIONS = [
  "정부세종청사 (1/2청사)",
  "세종시청 / 남측행정타운",
  "국책연구단지 (반곡동)",
  "세종테크노밸리 (집현동)",
  "대전 둔산 / 시청",
  "대전 대덕연구개발특구",
  "대전역 KTX",
  "오송역 KTX",
  "충남대학교병원 (도담동)",
  "조치원역 / 원도심",
  "직접 입력"
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  isOpen,
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState<number>(1);
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(["housing", "transport", "education"]);
  
  // Custom Profile
  const [profile, setProfile] = useState<UserProfile>({
    occupancyType: "OWN",
    maxPurchaseBudget: 6.0,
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

  const [customDestinationInput, setCustomDestinationInput] = useState<string>("");

  if (!isOpen) return null;

  const togglePriority = (id: string) => {
    if (selectedPriorities.includes(id)) {
      if (selectedPriorities.length > 1) {
        setSelectedPriorities(selectedPriorities.filter((p) => p !== id));
      }
    } else {
      if (selectedPriorities.length < 3) {
        setSelectedPriorities([...selectedPriorities, id]);
      }
    }
  };

  const handleFinish = () => {
    // Generate tailored weights
    const newWeights: WeightConfig = { ...DEFAULT_WEIGHTS };
    selectedPriorities.forEach((priId) => {
      const opt = PRIORITY_OPTIONS.find((o) => o.id === priId);
      if (opt && opt.domain in newWeights) {
        (newWeights as any)[opt.domain] = 0.9;
      }
    });

    const finalCommuteDest = profile.commuteDestination === "직접 입력" ? (customDestinationInput || "정부세종청사") : profile.commuteDestination;
    const finalProfile: UserProfile = {
      ...profile,
      commuteDestination: finalCommuteDest,
      selectedPriorities: selectedPriorities,
    };

    onComplete(finalProfile, newWeights);
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(15, 23, 42, 0.5)",
        backdropFilter: "blur(8px)",
        zIndex: 4000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        fontFamily: "'Pretendard', sans-serif",
      }}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "24px",
          width: "640px",
          maxWidth: "95vw",
          padding: "36px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          border: "1px solid #cbd5e1",
          position: "relative",
        }}
      >
        {/* Step Indicator */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ background: "#e0f2fe", color: "#0284c7", fontWeight: 800, fontSize: "12px", padding: "4px 10px", borderRadius: "20px" }}>
              STEP {step} / 3
            </span>
            <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>세종생활핏 AI 맞춤 온보딩</span>
          </div>

          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", fontSize: "13px", fontWeight: 600 }}>
            건너뛰기
          </button>
        </div>

        {/* STEP 1: 핵심 정주 가치 3가지 선택 */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: "22px", fontWeight: 800, color: "#0f172a", marginBottom: "8px", lineHeight: 1.3 }}>
              나에게 가장 중요한 <br />
              <span style={{ color: "#0284c7" }}>핵심 정주 가치 3가지</span>를 선택해주세요
            </h2>
            <p style={{ fontSize: "14px", color: "#475569", marginBottom: "24px", lineHeight: 1.5 }}>
              선택하신 3가지 지표가 생활권 추천 알고리즘의 최우선 기본 가중치로 자동 반영됩니다.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "28px" }}>
              {PRIORITY_OPTIONS.map((opt) => {
                const isSelected = selectedPriorities.includes(opt.id);
                return (
                  <div
                    key={opt.id}
                    onClick={() => togglePriority(opt.id)}
                    style={{
                      padding: "14px 16px",
                      borderRadius: "14px",
                      border: isSelected ? "2px solid #0284c7" : "1px solid #e2e8f0",
                      background: isSelected ? "#f0f9ff" : "#ffffff",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <LucideIcon name={opt.icon} size={20} color={isSelected ? "#0284c7" : "#64748b"} />
                      <span style={{ fontSize: "14px", fontWeight: isSelected ? 800 : 600, color: isSelected ? "#0f172a" : "#334155" }}>
                        {opt.label}
                      </span>
                    </div>
                    {isSelected && <Check size={18} color="#0284c7" />}
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setStep(2)}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "12px",
                border: "none",
                background: "linear-gradient(135deg, #0284c7, #2563eb)",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: "0 4px 14px rgba(2, 132, 199, 0.3)",
              }}
            >
              <span>다음: 예산 & 출퇴근 조건 설정</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* STEP 2: 예산 & 출퇴근 세부 조건 */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", marginBottom: "8px" }}>
              주거 형태, 예산 및 출퇴근 조건
            </h2>
            <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "20px" }}>
              내 현실적 주거비 범위와 직장 통근 동선을 설정합니다.
            </p>

            {/* Occupancy Type Tabs */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "16px", background: "#f1f5f9", padding: "4px", borderRadius: "10px" }}>
              {(["OWN", "JEONSE", "RENT"] as OccupancyType[]).map((t) => {
                const labels = { OWN: "매매", JEONSE: "전세", RENT: "월세" };
                const isActive = profile.occupancyType === t;
                return (
                  <button
                    key={t}
                    onClick={() => setProfile({ ...profile, occupancyType: t })}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: "8px",
                      border: "none",
                      background: isActive ? "#0284c7" : "transparent",
                      color: isActive ? "#ffffff" : "#475569",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "14px",
                      cursor: "pointer",
                    }}
                  >
                    {labels[t]}
                  </button>
                );
              })}
            </div>

            {/* Budget Slider */}
            {profile.occupancyType === "OWN" && (
              <div style={{ marginBottom: "18px", background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 700, color: "#334155" }}>최대 매매 예산</span>
                  <span style={{ fontSize: "16px", fontWeight: 800, color: "#0284c7" }}>{profile.maxPurchaseBudget}억원</span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={15.0}
                  step={0.5}
                  value={profile.maxPurchaseBudget}
                  onChange={(e) => setProfile({ ...profile, maxPurchaseBudget: parseFloat(e.target.value) })}
                  style={{ width: "100%", accentColor: "#0284c7", cursor: "pointer" }}
                />
              </div>
            )}

            {/* Commute Destination & Mode */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                  주요 출퇴근/이동 목적지
                </label>
                <select
                  value={profile.commuteDestination}
                  onChange={(e) => setProfile({ ...profile, commuteDestination: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#f8fafc", border: "1px solid #cbd5e1", fontSize: "14px", fontWeight: 600, outline: "none" }}
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {profile.commuteDestination === "직접 입력" && (
                  <input
                    type="text"
                    placeholder="목적지명을 입력하세요 (예: 대전 카이스트)"
                    value={customDestinationInput}
                    onChange={(e) => setCustomDestinationInput(e.target.value)}
                    style={{ width: "100%", marginTop: "6px", padding: "8px 12px", borderRadius: "8px", border: "1px solid #0284c7", fontSize: "13px" }}
                  />
                )}
              </div>

              {/* Transit Mode Selection */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                  주요 이동 수단
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  {[
                    { id: "ANY", label: "상관없음" },
                    { id: "CAR", label: "자차 운전" },
                    { id: "TRANSIT", label: "BRT/대중교통" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setProfile({ ...profile, commuteMode: m.id as any })}
                      style={{
                        flex: 1,
                        padding: "8px",
                        borderRadius: "8px",
                        border: profile.commuteMode === m.id ? "1.5px solid #0284c7" : "1px solid #e2e8f0",
                        background: profile.commuteMode === m.id ? "#e0f2fe" : "#f8fafc",
                        color: profile.commuteMode === m.id ? "#0369a1" : "#475569",
                        fontWeight: profile.commuteMode === m.id ? 700 : 500,
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => setStep(1)}
                style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", background: "#ffffff", fontWeight: 700, cursor: "pointer" }}
              >
                이전
              </button>
              <button
                onClick={() => setStep(3)}
                style={{ flex: 2, padding: "12px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg, #0284c7, #2563eb)", color: "#ffffff", fontWeight: 800, cursor: "pointer" }}
              >
                다음: AI 자연어 요구사항 입력
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: AI 자연어 추가 요구사항 입력 */}
        {step === 3 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <Sparkles size={22} color="#0284c7" />
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                나만의 추가 조건 & 원하는 동네 분위기 (자연어 입력)
              </h2>
            </div>
            <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "20px", lineHeight: 1.5 }}>
              선택 항목에 담기 어려웠던 구체적인 라이프스타일이나 원하는 분위기를 자유롭게 입력하시면, 세종생활핏 AI가 문맥을 분석하여 최종 랭킹에 반영합니다.
            </p>

            <textarea
              rows={4}
              placeholder="예: 아이 소아과 가깝고 주말에 금강 보행교나 호수공원 산책하기 좋은 조용한 6억대 아파트 추천해주세요!"
              value={profile.naturalLanguagePrompt || ""}
              onChange={(e) => setProfile({ ...profile, naturalLanguagePrompt: e.target.value })}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "12px",
                border: "1.5px solid #0284c7",
                background: "#f0f9ff",
                fontSize: "14px",
                color: "#0f172a",
                fontWeight: 500,
                outline: "none",
                marginBottom: "24px",
                resize: "none",
              }}
            />

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => setStep(2)}
                style={{ flex: 1, padding: "14px", borderRadius: "10px", border: "1px solid #cbd5e1", background: "#ffffff", fontWeight: 700, cursor: "pointer" }}
              >
                이전
              </button>
              <button
                onClick={handleFinish}
                style={{
                  flex: 2,
                  padding: "14px",
                  borderRadius: "10px",
                  border: "none",
                  background: "linear-gradient(135deg, #0284c7, #2563eb)",
                  color: "#ffffff",
                  fontSize: "15px",
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(2, 132, 199, 0.3)",
                }}
              >
                🎯 맞춤 분석 & 최적 생활권 리포트 보기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
