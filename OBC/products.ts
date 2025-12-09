/**
 * Stripe products and prices configuration
 * Centralized product definitions for Orion_Oportunizze
 */

export const PRODUCTS = {
  CONSULTANT: {
    name: "Plano Consultant",
    description: "Validação Rápida e Objetiva - NEXUS seleciona 3 experts automaticamente",
    price: 54900, // R$549.00 in cents
    currency: "brl",
  },
  PARTNER: {
    name: "Plano Partner",
    description: "Análise Completa Integrada - Todos os 8 experts com plano estratégico detalhado",
    price: 189000, // R$1,890.00 in cents
    currency: "brl",
  },
  UPSELL_EXPERT: {
    name: "Expert Individual",
    description: "Adicione análise completa de um expert específico",
    price: 5000, // R$50.00 in cents
    currency: "brl",
  },
} as const;

export type TierType = "CONSULTANT" | "PARTNER";
export type ExpertCode = "IAR" | "EED" | "CFO" | "MKTG" | "TEND" | "COO" | "MONITOR" | "NEXUS";

export const EXPERTS = {
  IAR: {
    code: "IAR" as const,
    icon: "🔍",
    name: "IAR",
    title: "Intelligent Analysis & Research",
    description: "Análise de mercado 360° com foco em TAM/SAM/SOM, oportunidades ocultas, análise de concorrência e dados globais para identificar o potencial real do seu negócio.",
  },
  EED: {
    code: "EED" as const,
    icon: "⚙️",
    name: "EED",
    title: "Entrepreneurial Exploration & Design",
    description: "Estratégia multi-pathway com roadmaps alternativos, validação de ideias, simulações de cenários e análise de pivôs para maximizar suas chances de sucesso.",
  },
  CFO: {
    code: "CFO" as const,
    icon: "💰",
    name: "CFO",
    title: "Chief Financial Officer",
    description: "Viabilidade financeira completa incluindo fluxo de caixa, ROI, break-even, estratégias de funding e análise de riscos fiscais para garantir sustentabilidade.",
  },
  MKTG: {
    code: "MKTG" as const,
    icon: "📢",
    name: "MKTG",
    title: "Marketing Strategy",
    description: "Estratégia go-to-market com canais de aquisição, branding, funil de conversão, SEO/SEM e táticas de engajamento para conquistar seu público-alvo.",
  },
  TEND: {
    code: "TEND" as const,
    icon: "📈",
    name: "TEND",
    title: "Trend Analysis",
    description: "Análise de tendências e timing com previsões Fibonacci, identificação de disruptors, ciclos econômicos e recomendações de lançamento e adaptações.",
  },
  COO: {
    code: "COO" as const,
    icon: "🛠️",
    name: "COO",
    title: "Chief Operating Officer",
    description: "Plano de execução 90 dias com operações escaláveis, estruturação de equipes, definição de prazos, ferramentas no-code e sistema de monitoramento.",
  },
  MONITOR: {
    code: "MONITOR" as const,
    icon: "📊",
    name: "MONITOR",
    title: "Performance Monitor",
    description: "Sistema de KPIs e métricas com dashboards, alertas automáticos, otimização contínua, benchmarks de mercado e relatórios semanais de performance.",
  },
  NEXUS: {
    code: "NEXUS" as const,
    icon: "🧠",
    name: "NEXUS",
    title: "Neural Executive System",
    description: "Orquestração inteligente com consenso 50%, viabilidade 25%, reversibilidade 15%, tendências 10%. Gera score 0-100 (🟢85-100 Alta, 🟡70-84 Média, 🟠50-69 Baixa, 🔴<50 Crítica).",
  },
} as const;

// Experts selected automatically for CONSULTANT tier
export const CONSULTANT_EXPERTS: ExpertCode[] = ["IAR", "EED", "NEXUS"];

// All experts for PARTNER tier
export const PARTNER_EXPERTS: ExpertCode[] = ["IAR", "EED", "CFO", "MKTG", "TEND", "COO", "MONITOR", "NEXUS"];
