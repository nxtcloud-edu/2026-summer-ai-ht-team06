import { WeightConfig } from "../types";

export interface PersonaPreset {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  weights: WeightConfig;
}

export const DOMAIN_DETAILS: Record<
  keyof WeightConfig,
  { name_ko: string; desc: string; icon: string }
> = {
  medical: { name_ko: "의료", desc: "종합병원 접근성 및 의료 인프라", icon: "HeartPulse" },
  childcare: { name_ko: "출산·육아", desc: "보육시설 밀집도 및 출생 친화도", icon: "Baby" },
  education: { name_ko: "교육", desc: "학교 분포 및 학원 인프라 수준", icon: "GraduationCap" },
  jobs: { name_ko: "일자리", desc: "종사자 수 및 고용 기회 수준", icon: "Briefcase" },
  housing: { name_ko: "주거", desc: "주거 비용 부담 및 주택 인프라", icon: "Home" },
  transport: { name_ko: "교통", desc: "대중교통 대기시간 및 도로 안전성", icon: "Train" },
  convenience: { name_ko: "생활편의", desc: "마트 접근성 및 소매점 분포", icon: "Building2" },
  culture: { name_ko: "문화·여가", desc: "공원 접근성 및 체육·문화 시설", icon: "Trees" },
  elderly: { name_ko: "고령자 생활", desc: "고령 인구 정주 편의성 수준", icon: "Users" },
  youth: { name_ko: "청년생활", desc: "청년 기회 및 청년 친화 인프라", icon: "MapPin" },
  family: { name_ko: "가족정주", desc: "가족 구성원 중심의 종합 편의성", icon: "Users" },
  digital: { name_ko: "디지털", desc: "스마트 CCTV 연계 및 공공 와이파이", icon: "ShieldCheck" },
  safety: { name_ko: "안전", desc: "범죄 및 화재 치안 대응 안전도", icon: "ShieldCheck" },
  public_service: { name_ko: "공공서비스", desc: "행정복지센터 접근 및 민원 만족도", icon: "Building2" },
  demographic: { name_ko: "인구구조", desc: "인구 활력 및 연령별 비율 분포", icon: "Users" },
  floating_pop: { name_ko: "생활인구", desc: "유동인구 및 지역 활동 활력도", icon: "MapPin" },
};

export const DOMAIN_GROUPS = [
  {
    title: "생활 기반",
    domains: ["housing", "transport", "convenience", "digital"] as (keyof WeightConfig)[],
  },
  {
    title: "성장·가족",
    domains: ["childcare", "education", "family"] as (keyof WeightConfig)[],
  },
  {
    title: "사회·경제",
    domains: ["jobs", "youth", "demographic", "floating_pop"] as (keyof WeightConfig)[],
  },
  {
    title: "건강·안전",
    domains: ["medical", "elderly", "safety"] as (keyof WeightConfig)[],
  },
  {
    title: "문화·공공",
    domains: ["culture", "public_service"] as (keyof WeightConfig)[],
  },
];

export const PERSONA_PRESETS: PersonaPreset[] = [
  {
    id: "youth",
    title: "2030 청년 1인가구",
    description: "일자리와 이동 편의, 생활 인프라를 중요하게 봐요.",
    highlights: ["일자리", "교통", "생활편의"],
    weights: {
      youth: 1.0,
      jobs: 0.9,
      transport: 0.9,
      convenience: 0.8,
      housing: 0.8,
      culture: 0.7,
      digital: 0.6,
      safety: 0.5,
      medical: 0.4,
      public_service: 0.4,
      education: 0.2,
      family: 0.2,
      childcare: 0.1,
      elderly: 0.1,
      demographic: 0.4,
      floating_pop: 0.4,
    },
  },
  {
    id: "family",
    title: "자녀 동반 가족",
    description: "교육·육아·안전이 균형 잡힌 생활권을 찾아요.",
    highlights: ["교육", "육아", "안전"],
    weights: {
      childcare: 1.0,
      education: 1.0,
      family: 1.0,
      safety: 0.9,
      medical: 0.8,
      culture: 0.8,
      housing: 0.7,
      transport: 0.7,
      jobs: 0.6,
      public_service: 0.6,
      convenience: 0.6,
      elderly: 0.3,
      youth: 0.4,
      digital: 0.4,
      demographic: 0.4,
      floating_pop: 0.4,
    },
  },
  {
    id: "senior",
    title: "액티브 시니어",
    description: "의료 접근성과 편리하고 안전한 생활환경을 중요하게 봐요.",
    highlights: ["의료", "안전", "생활편의"],
    weights: {
      elderly: 1.0,
      medical: 1.0,
      public_service: 0.9,
      safety: 0.9,
      convenience: 0.8,
      culture: 0.7,
      transport: 0.7,
      digital: 0.4,
      childcare: 0.1,
      education: 0.4,
      jobs: 0.4,
      housing: 0.4,
      youth: 0.4,
      family: 0.4,
      demographic: 0.4,
      floating_pop: 0.4,
    },
  },
];

export const DEFAULT_WEIGHTS: WeightConfig = {
  medical: 0.5,
  childcare: 0.5,
  education: 0.5,
  jobs: 0.5,
  housing: 0.5,
  transport: 0.5,
  convenience: 0.5,
  culture: 0.5,
  elderly: 0.5,
  youth: 0.5,
  family: 0.5,
  digital: 0.5,
  safety: 0.5,
  public_service: 0.5,
  demographic: 0.5,
  floating_pop: 0.5,
};
