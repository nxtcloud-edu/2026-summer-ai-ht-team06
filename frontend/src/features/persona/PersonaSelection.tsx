import React from "react";
import { CheckCircle2, User, Baby, Users, Sliders } from "lucide-react";
import { PERSONA_PRESETS, PersonaPreset } from "../../constants";

interface PersonaSelectionProps {
  selectedPersonaId: string | null;
  onSelectPersona: (persona: PersonaPreset) => void;
  onCustomClick: () => void;
}

export const PersonaSelection: React.FC<PersonaSelectionProps> = ({
  selectedPersonaId,
  onSelectPersona,
  onCustomClick,
}) => {
  const getIcon = (id: string, isSelected: boolean) => {
    const iconColor = isSelected ? "#ffffff" : "#0284c7";
    switch (id) {
      case "youth":
        return <User size={26} color={iconColor} />;
      case "family":
        return <Baby size={26} color={iconColor} />;
      case "senior":
        return <Users size={26} color={iconColor} />;
      default:
        return <User size={26} color={iconColor} />;
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "28px" }}>
      {/* Title Section - Centered */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
          나의 라이프스타일 유형 선택
        </h3>
        <p style={{ fontSize: "13px", color: "#64748b", marginTop: "4px", margin: 0, fontWeight: 500 }}>
          선택한 가구 유형에 맞춰 16개 정주환경 지표 가중치가 자동으로 세팅됩니다.
        </p>
      </div>

      {/* Cards Grid - 3 Column Centered */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
          width: "100%",
          marginBottom: "20px",
        }}
      >
        {PERSONA_PRESETS.map((preset) => {
          const isSelected = selectedPersonaId === preset.id;
          return (
            <div
              key={preset.id}
              onClick={() => onSelectPersona(preset)}
              style={{
                background: isSelected ? "linear-gradient(135deg, #f0f9ff, #e0f2fe)" : "#ffffff",
                border: isSelected ? "2.5px solid #0284c7" : "1px solid #e2e8f0",
                borderRadius: "20px",
                padding: "26px 20px",
                cursor: "pointer",
                boxShadow: isSelected
                  ? "0 12px 30px -5px rgba(2, 132, 199, 0.2)"
                  : "0 4px 18px rgba(0, 0, 0, 0.04)",
                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                transform: isSelected ? "translateY(-4px)" : "none",
              }}
            >
              {/* Selected Top Badge */}
              {isSelected && (
                <div
                  style={{
                    position: "absolute",
                    top: "14px",
                    right: "14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    background: "#0284c7",
                    color: "#ffffff",
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: "12px",
                  }}
                >
                  <CheckCircle2 size={13} color="#ffffff" />
                  <span>선택됨</span>
                </div>
              )}

              {/* Centered Circle Icon Badge */}
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: isSelected ? "linear-gradient(135deg, #0284c7, #2563eb)" : "#f1f5f9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "14px",
                  boxShadow: isSelected ? "0 6px 16px rgba(2, 132, 199, 0.3)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                {getIcon(preset.id, isSelected)}
              </div>

              {/* Title & Description Centered */}
              <h4 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", marginBottom: "6px", margin: 0 }}>
                {preset.title}
              </h4>

              <p style={{ fontSize: "13px", color: "#475569", lineHeight: 1.5, marginBottom: "18px", marginTop: "4px", fontWeight: 500, minHeight: "38px" }}>
                {preset.description}
              </p>

              {/* Centered Highlight Tags */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center", marginTop: "auto" }}>
                {preset.highlights.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: isSelected ? "#0369a1" : "#475569",
                      background: isSelected ? "#ffffff" : "#f1f5f9",
                      border: isSelected ? "1px solid #bae6fd" : "1px solid #e2e8f0",
                      padding: "4px 12px",
                      borderRadius: "20px",
                    }}
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Centered Secondary Custom Button */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <button
          onClick={onCustomClick}
          style={{
            background: selectedPersonaId === null ? "linear-gradient(135deg, #0284c7, #2563eb)" : "#ffffff",
            border: selectedPersonaId === null ? "none" : "1.5px solid #cbd5e1",
            color: selectedPersonaId === null ? "#ffffff" : "#334155",
            padding: "10px 24px",
            borderRadius: "30px",
            fontSize: "14px",
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: selectedPersonaId === null ? "0 6px 18px rgba(2, 132, 199, 0.3)" : "0 2px 8px rgba(0, 0, 0, 0.04)",
            transition: "all 0.2s ease",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Sliders size={16} color={selectedPersonaId === null ? "#ffffff" : "#0284c7"} />
          <span>직접 조건 설정하기 (나만의 커스텀 설정)</span>
        </button>
      </div>
    </div>
  );
};
