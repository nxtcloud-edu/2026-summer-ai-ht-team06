import React from "react";
import { ShieldCheck, Database, Award } from "lucide-react";

interface HeroProps {
  topRecommendations?: { name: string; score: number }[];
  suitableCount?: number;
  totalCount?: number;
}

export const Hero: React.FC<HeroProps> = ({ suitableCount = 0, totalCount = 20 }) => {
  return (
    <section
      className="hero-section"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "32px",
        padding: "32px",
        alignItems: "center",
        background: "#ffffff",
        borderRadius: "20px",
        border: "1px solid #e2e8f0",
        boxShadow: "0 4px 20px -2px rgba(0, 0, 0, 0.04)",
        marginBottom: "28px",
      }}
    >
      {/* Left Content */}
      <div className="hero-content">
        <span
          className="eyebrow"
          style={{
            display: "inline-block",
            fontSize: "13px",
            fontWeight: 700,
            color: "#0284c7",
            background: "#e0f2fe",
            padding: "4px 10px",
            borderRadius: "6px",
            marginBottom: "12px",
          }}
        >
          세종특별자치시 맞춤형 생활권 최적화 플랫폼
        </span>

        <h1
          style={{
            fontSize: "32px",
            fontWeight: 800,
            color: "#0f172a",
            letterSpacing: "-0.02em",
            marginBottom: "12px",
            lineHeight: 1.3,
          }}
        >
          내 예산과 출퇴근 조건에 딱 맞는 <br />
          <span style={{ color: "#0284c7" }}>세종시 최고의 동네</span>를 찾아드립니다
        </h1>

        <p
          style={{
            fontSize: "15px",
            color: "#475569",
            lineHeight: 1.6,
            marginBottom: "24px",
          }}
        >
          16가지 공공 통계 데이터와 예산 Hard-Filter, 통근 소요시간 및 치안·미래 개발계획 타임라인을 바탕으로 당신의 의사결정을 정밀하게 지원합니다.
        </p>

        {/* Feature Highlights */}
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#334155", fontSize: "14px", fontWeight: 600 }}>
            <ShieldCheck size={18} color="#059669" />
            <span>국토교통부 실거래가 100% 반영</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#334155", fontSize: "14px", fontWeight: 600 }}>
            <Database size={18} color="#0284c7" />
            <span>20개 읍면동 다차원 지표</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#334155", fontSize: "14px", fontWeight: 600 }}>
            <Award size={18} color="#d97706" />
            <span>수리적 MCDM 알고리즘</span>
          </div>
        </div>
      </div>

      {/* Right Stats Box */}
      <div
        style={{
          background: "linear-gradient(135deg, #e0f2fe, #f0f9ff)",
          borderRadius: "16px",
          padding: "24px",
          border: "1px solid #bae6fd",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "#0369a1" }}>실시간 예산 적합 분석</span>
          <span style={{ fontSize: "12px", color: "#0284c7", background: "#ffffff", padding: "2px 8px", borderRadius: "10px", fontWeight: 700 }}>
            LIVE
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
          <span style={{ fontSize: "40px", fontWeight: 900, color: "#0f172a" }}>{suitableCount}</span>
          <span style={{ fontSize: "16px", fontWeight: 700, color: "#334155" }}>/ {totalCount}개 생활권 추천 가능</span>
        </div>

        <div style={{ fontSize: "13px", color: "#475569", lineHeight: 1.5, background: "#ffffff", padding: "12px 14px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
          💬 예산 및 출퇴근 조건 변경 시 실시간으로 생활권 랭킹과 시세 차액이 재계산됩니다.
        </div>
      </div>
    </section>
  );
};
