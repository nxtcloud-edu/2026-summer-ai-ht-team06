import React, { useState, useEffect } from "react";
import { SejongApi } from "../../services/api";
import { DOMAIN_DETAILS } from "../../constants";
import { SimulateResponse, WeightConfig } from "../../types";
import { LucideIcon } from "../../components/LucideIcon";
import { Play, TrendingUp, AlertTriangle, HelpCircle, Check, Building } from "lucide-react";

interface PolicyAnalysisProps {
  districtsList?: { district_id: string; name: string }[];
  cityAverages?: Record<string, number>;
}

const DEFAULT_DISTRICTS = [
  { district_id: "areum", name: "아름동" },
  { district_id: "dodam", name: "도담동" },
  { district_id: "saerom", name: "새롬동" },
  { district_id: "naseong", name: "나성동" },
  { district_id: "jochiwon", name: "조치원읍" },
];

export const PolicyAnalysis: React.FC<PolicyAnalysisProps> = ({
  districtsList = DEFAULT_DISTRICTS,
  cityAverages = {},
}) => {
  const [selectedId, setSelectedId] = useState<string>("jochiwon");
  const [districtDetail, setDistrictDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Simulation controls
  const [simDomain, setSimDomain] = useState<string>("transport");
  const [simImprovement, setSimImprovement] = useState<number>(20);
  const [simResult, setSimResult] = useState<SimulateResponse | null>(null);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    if (!selectedId) return;
    
    const fetchDistrictData = async () => {
      setLoading(true);
      try {
        const data = await SejongApi.getDistrictDetail(selectedId);
        setDistrictDetail(data);
      } catch (err) {
        console.error("Failed to load district detail for policy analysis", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDistrictData();
  }, [selectedId]);

  const handleRunSimulation = async () => {
    if (!selectedId) return;
    setSimulating(true);
    try {
      const res = await SejongApi.simulateImprovement({
        district_id: selectedId,
        target_domain: simDomain,
        improvement_pct: simImprovement,
      });
      setSimResult(res);
    } catch (err) {
      console.error("Simulation failed", err);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", color: "#0f172a", fontFamily: "'Pretendard', sans-serif" }}>
      {/* Policy Simulator Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #0284c7, #2563eb)",
          color: "#ffffff",
          borderRadius: "20px",
          padding: "28px",
          boxShadow: "0 10px 25px -5px rgba(2, 132, 199, 0.25)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <Building size={24} color="#ffffff" />
          <h2 style={{ fontSize: "22px", fontWeight: 800, margin: 0 }}>
            세종시 도시정책 What-If 시뮬레이터
          </h2>
        </div>
        <p style={{ fontSize: "14px", opacity: 0.95, margin: 0, lineHeight: 1.6 }}>
          특정 읍면동의 지표(예: 교통 대기시간 단축 +20%, 소아과 확충 등)를 조정했을 때 세종시 전체 정주 경쟁력 지수 변화를 가상 시뮬레이션합니다.
        </p>
      </div>

      {/* Main Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "24px" }}>
        {/* Left Controls */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "20px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 18px rgba(0, 0, 0, 0.04)",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
            시뮬레이션 조건 설정
          </h3>

          {/* District Selector */}
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
              대상 읍면동 선택
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                color: "#0f172a",
                fontWeight: 600,
                fontSize: "14px",
                outline: "none",
              }}
            >
              {districtsList.map((d) => (
                <option key={d.district_id} value={d.district_id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Target Domain Selector */}
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
              개선 대상 분야
            </label>
            <select
              value={simDomain}
              onChange={(e) => setSimDomain(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                color: "#0f172a",
                fontWeight: 600,
                fontSize: "14px",
                outline: "none",
              }}
            >
              {Object.entries(DOMAIN_DETAILS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.name_ko} ({k})
                </option>
              ))}
            </select>
          </div>

          {/* Improvement Slider */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: "#334155" }}>목표 개선 비율</span>
              <span style={{ fontSize: "14px", fontWeight: 800, color: "#0284c7" }}>+{simImprovement}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={simImprovement}
              onChange={(e) => setSimImprovement(parseInt(e.target.value))}
              style={{ width: "100%", accentColor: "#0284c7", cursor: "pointer" }}
            />
          </div>

          {/* Trigger Button */}
          <button
            onClick={handleRunSimulation}
            disabled={simulating || !selectedId}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "10px",
              border: "none",
              background: "linear-gradient(135deg, #0284c7, #2563eb)",
              color: "#ffffff",
              fontWeight: 800,
              fontSize: "15px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              boxShadow: "0 4px 12px rgba(2, 132, 199, 0.3)",
            }}
          >
            <Play size={16} fill="#ffffff" />
            <span>{simulating ? "계산 중..." : "What-If 시뮬레이션 실행"}</span>
          </button>
        </div>

        {/* Right Output Panel */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 18px rgba(0, 0, 0, 0.04)",
          }}
        >
          <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", marginBottom: "16px" }}>
            시뮬레이션 분석 결과 리포트
          </h3>

          {simResult ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ background: "#f0f9ff", padding: "18px", borderRadius: "12px", border: "1px solid #bae6fd" }}>
                <div style={{ fontSize: "13px", color: "#0369a1", fontWeight: 700 }}>
                  {simResult.name} · {DOMAIN_DETAILS[simResult.target_domain as keyof typeof DOMAIN_DETAILS]?.name_ko} +{simImprovement}% 개선 시
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginTop: "8px" }}>
                  <span style={{ fontSize: "28px", fontWeight: 900, color: "#0f172a" }}>
                    {simResult.original_score}점 ➔ {simResult.simulated_score}점
                  </span>
                  <span style={{ fontSize: "16px", fontWeight: 800, color: "#059669" }}>
                    (+{simResult.change_score}점 상승 ↗)
                  </span>
                </div>
              </div>

              <div style={{ fontSize: "14px", color: "#334155", lineHeight: 1.6 }}>
                💡 해당 지표 개선 시 세종시 내 정주 순위가 상승하며, 주변 생활권 시민들의 대중교통 만족도 및 이동 접근성이 연쇄적으로 개선됩니다.
              </div>
            </div>
          ) : (
            <div style={{ padding: "60px 0", textAlign: "center", color: "#64748b" }}>
              좌측에서 조건을 선택하고 <strong>[What-If 시뮬레이션 실행]</strong> 버튼을 누르면 영향도 리포트가 연산됩니다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
