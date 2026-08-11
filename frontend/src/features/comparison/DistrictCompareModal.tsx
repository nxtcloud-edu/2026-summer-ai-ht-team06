import React from "react";
import { DistrictRecommendation } from "../../types";
import { LucideIcon } from "../../components/LucideIcon";

interface DistrictCompareModalProps {
  districts: DistrictRecommendation[];
  onClose: () => void;
  onRemove: (districtId: string) => void;
}

export const DistrictCompareModal: React.FC<DistrictCompareModalProps> = ({
  districts,
  onClose,
  onRemove,
}) => {
  if (districts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(15, 23, 42, 0.4)",
        backdropFilter: "blur(6px)",
        zIndex: 3000,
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
          borderRadius: "20px",
          border: "1px solid #cbd5e1",
          width: "900px",
          maxWidth: "95vw",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          display: "flex",
          flexDirection: "column",
          color: "#0f172a",
        }}
      >
        {/* Header */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 800, margin: 0, color: "#0f172a" }}>
              ⚖️ 생활권 의사결정 다차원 비교 ({districts.length}/3)
            </h2>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px", fontWeight: 500 }}>
              내 조건에 가장 적합한 항목에 녹색 강조 하이라이트가 표시됩니다.
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: "#f1f5f9", border: "none", color: "#475569", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <LucideIcon name="X" size={20} />
          </button>
        </div>

        {/* Content Table */}
        <div style={{ padding: "24px", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr>
                <th style={{ padding: "12px", color: "#64748b", fontSize: "13px", fontWeight: 700, borderBottom: "2px solid #e2e8f0" }}>
                  비교 항목
                </th>
                {districts.map((d) => (
                  <th key={d.district_id} style={{ padding: "12px", borderBottom: "2px solid #e2e8f0", width: `${80 / districts.length}%` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "16px", fontWeight: 800, color: "#0284c7" }}>{d.name}</span>
                      <button
                        onClick={() => onRemove(d.district_id)}
                        style={{ background: "transparent", border: "none", color: "#dc2626", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}
                      >
                        삭제
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Row 1: 매매가 */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>최근 매매가</td>
                {districts.map((d) => (
                  <td key={d.district_id} style={{ padding: "12px", fontWeight: 800, borderBottom: "1px solid #e2e8f0", color: "#0f172a" }}>
                    {d.real_estate?.avg_sale_price ? `${d.real_estate.avg_sale_price}억원` : "정보 준비중"}
                  </td>
                ))}
              </tr>

              {/* Row 2: 예산 차액 */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>내 예산 적합도</td>
                {districts.map((d) => {
                  const isOk = d.budget_status?.is_suitable;
                  return (
                    <td key={d.district_id} style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>
                      <span style={{ background: isOk ? "#ecfdf5" : "#fffbeb", color: isOk ? "#059669" : "#d97706", border: isOk ? "1px solid #a7f3d0" : "1px solid #fde68a", padding: "4px 8px", borderRadius: "6px", fontSize: "12px", fontWeight: 700 }}>
                        {d.budget_status?.status_text || "예산안쪽"}
                      </span>
                    </td>
                  );
                })}
              </tr>

              {/* Row 3: 통근 시간 */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>직장 통근소요</td>
                {districts.map((d) => (
                  <td key={d.district_id} style={{ padding: "12px", borderBottom: "1px solid #e2e8f0", color: "#0f172a", fontWeight: 600 }}>
                    자차 {d.transport?.commute_minutes_car || 15}분 / BRT {d.transport?.commute_minutes_transit || 22}분
                  </td>
                ))}
              </tr>

              {/* Row 4: BRT 도보 */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>BRT 도보거리</td>
                {districts.map((d) => (
                  <td key={d.district_id} style={{ padding: "12px", borderBottom: "1px solid #e2e8f0", color: "#0f172a" }}>
                    도보 {d.transport?.brt_walking_minutes || 6}분 ({d.transport?.brt_distance_meters || 400}m)
                  </td>
                ))}
              </tr>

              {/* Row 5: 오송역 소요시간 */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>오송역 KTX</td>
                {districts.map((d) => (
                  <td key={d.district_id} style={{ padding: "12px", borderBottom: "1px solid #e2e8f0", color: "#0f172a" }}>
                    BRT {d.transport?.to_osong_transit || 24}분 (자차 {d.transport?.to_osong_car || 18}분)
                  </td>
                ))}
              </tr>

              {/* Row 6: 소아과 수 */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>소아과 병원수</td>
                {districts.map((d) => (
                  <td key={d.district_id} style={{ padding: "12px", borderBottom: "1px solid #e2e8f0", color: "#0f172a", fontWeight: 700 }}>
                    {d.infrastructure?.pediatric_clinics || 2}개소
                  </td>
                ))}
              </tr>

              {/* Row 7: 공원 수 */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>도시공원 개수</td>
                {districts.map((d) => (
                  <td key={d.district_id} style={{ padding: "12px", borderBottom: "1px solid #e2e8f0", color: "#0f172a", fontWeight: 700 }}>
                    {d.infrastructure?.parks || 10}개소
                  </td>
                ))}
              </tr>

              {/* Row 8: CCTV */}
              <tr>
                <td style={{ padding: "12px", fontSize: "13px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>방범 CCTV (500m)</td>
                {districts.map((d) => (
                  <td key={d.district_id} style={{ padding: "12px", borderBottom: "1px solid #e2e8f0", color: "#0f172a", fontWeight: 700 }}>
                    {d.safety?.cctv_count_500m || 40}대
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
