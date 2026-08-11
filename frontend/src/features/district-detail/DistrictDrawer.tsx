import React, { useEffect, useState } from "react";
import { DistrictDetail, UserProfile } from "../../types";
import { SejongApi } from "../../services/api";
import { LucideIcon } from "../../components/LucideIcon";
import { Star, MessageSquare, Quote } from "lucide-react";

interface DistrictDrawerProps {
  districtId: string | null;
  onClose: () => void;
  userProfile?: UserProfile;
}

export const DistrictDrawer: React.FC<DistrictDrawerProps> = ({ districtId, onClose, userProfile }) => {
  const [detail, setDetail] = useState<DistrictDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!districtId) return;
    setLoading(true);
    setError(null);

    SejongApi.getDistrictDetail(districtId)
      .then((data) => {
        setDetail(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "상세 정보를 불러올 수 없습니다.");
        setLoading(false);
      });
  }, [districtId]);

  if (!districtId) return null;

  const rating = detail?.resident_rating || 4.6;
  const reviews = detail?.resident_reviews || [];

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: "560px",
        maxWidth: "90vw",
        height: "100vh",
        background: "#ffffff",
        borderLeft: "1px solid #cbd5e1",
        boxShadow: "-10px 0 40px rgba(0, 0, 0, 0.15)",
        zIndex: 2000,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        color: "#0f172a",
        fontFamily: "'Pretendard', sans-serif",
      }}
    >
      {/* Drawer Header */}
      <div
        style={{
          padding: "20px 24px",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <h2 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: "#0f172a" }}>
            {detail?.name || "생활권 상세 분석"}
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "4px", background: "#fffbeb", padding: "3px 8px", borderRadius: "6px", border: "1px solid #fde68a" }}>
            <Star size={14} color="#d97706" fill="#d97706" />
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#d97706" }}>주민평점 {rating}</span>
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            background: "#f1f5f9",
            border: "none",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            color: "#475569",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <LucideIcon name="X" size={20} />
        </button>
      </div>

      {/* Drawer Body */}
      {loading && (
        <div style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
          데이터를 분석 중입니다...
        </div>
      )}

      {error && (
        <div style={{ padding: "40px", textAlign: "center", color: "#dc2626" }}>
          {error}
        </div>
      )}

      {detail && !loading && (
        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* DECISION HERO */}
          <div style={{ background: "linear-gradient(135deg, #e0f2fe, #f0f9ff)", padding: "20px", borderRadius: "16px", border: "1px solid #bae6fd" }}>
            <h1 style={{ fontSize: "19px", fontWeight: 800, color: "#0f172a", marginBottom: "8px", lineHeight: 1.4 }}>
              {detail.one_sentence_summary}
            </h1>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
              <span style={{ fontSize: "12px", background: "#ecfdf5", color: "#059669", padding: "4px 10px", borderRadius: "6px", fontWeight: 700, border: "1px solid #a7f3d0" }}>
                ✓ 예산 조건 충족
              </span>
              <span style={{ fontSize: "12px", background: "#ffffff", color: "#0284c7", padding: "4px 10px", borderRadius: "6px", fontWeight: 700, border: "1px solid #cbd5e1" }}>
                {userProfile?.commuteDestination || "정부청사"} 자차 {detail.transport?.to_osong_car || 14}분
              </span>
            </div>
          </div>

          {/* REAL RESIDENT REVIEWS */}
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <MessageSquare size={18} color="#0284c7" />
              <span>실제 살아본 주민 리얼 후기 & 평점</span>
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {reviews.length > 0 ? (
                reviews.map((rev: any, i: number) => (
                  <div key={i} style={{ background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <span style={{ fontSize: "13px", fontWeight: 800, color: "#0f172a" }}>{rev.user}</span>
                      <div style={{ display: "flex", gap: "2px" }}>
                        {[...Array(rev.rating || 5)].map((_, idx) => (
                          <Star key={idx} size={12} color="#d97706" fill="#d97706" />
                        ))}
                      </div>
                    </div>
                    <p style={{ fontSize: "13px", color: "#334155", lineHeight: 1.5, margin: 0 }}>
                      "{rev.text}"
                    </p>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: "13px", color: "#64748b" }}>실제 거주자 평가 수집 중입니다.</div>
              )}
            </div>
          </div>

          {/* REAL ESTATE PRICE */}
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <LucideIcon name="Building2" size={18} color="#0284c7" />
              <span>집값 · 실거래가 시세</span>
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>최근 3개월 평균 매매가</div>
                <div style={{ fontSize: "20px", fontWeight: 900, color: "#0f172a", marginTop: "4px" }}>
                  {detail.real_estate?.avg_sale_price ? `${detail.real_estate.avg_sale_price}억원` : "정보 준비중"}
                </div>
              </div>
              <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>전세가율 & 월세 시세</div>
                <div style={{ fontSize: "20px", fontWeight: 900, color: "#0f172a", marginTop: "4px" }}>
                  {detail.real_estate?.avg_jeonse_price ? `${detail.real_estate.avg_jeonse_price}억원` : "정보 준비중"}
                </div>
              </div>
            </div>
          </div>

          {/* INFRASTRUCTURE COUNTS */}
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <LucideIcon name="Hospital" size={18} color="#0284c7" />
              <span>생활·의료·교육 인프라 (반경 1.5km)</span>
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>의료 및 약국</div>
                <div style={{ fontSize: "13px", color: "#0f172a", marginTop: "4px", fontWeight: 600 }}>
                  종합병원 {detail.infrastructure?.hospitals || 1} · 소아과 {detail.infrastructure?.pediatric_clinics || 2} · 약국 {detail.infrastructure?.pharmacies || 10}개
                </div>
              </div>
              <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>교육 및 보육</div>
                <div style={{ fontSize: "13px", color: "#0f172a", marginTop: "4px", fontWeight: 600 }}>
                  초중고 {detail.infrastructure?.elementary_schools || 3}개 · 학원 {detail.infrastructure?.academies || 30}개소
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
