// ============================================================================
// CÁLCULO DE REEMBOLSO FORA DA REDE
// Lei 9.656/1998 (art. 12) + CDC + Jurisprudência STJ (3 teses unidas)
// ============================================================================

import {
  PONTO_MEDIO_VALOR_PAGO,
  REEMBOLSO_ASTREINTES_DIARIA,
  REEMBOLSO_ASTREINTES_DIAS_ESTIMADOS,
  REEMBOLSO_CORRECAO_INTEGRAL,
  REEMBOLSO_PERCENTUAL_OTIMISTA_C,
  REEMBOLSO_PERCENTUAL_PARCIAL,
  type RespostasReembolso,
} from "./types";

// ============================================================================
// CENÁRIOS
// ============================================================================

export type Cenario = "A_PARCIAL" | "B_INTEGRAL" | "C_EXCEPCIONAL";

export const LABEL_CENARIO: Record<Cenario, string> = {
  A_PARCIAL: "Cenário A — Reembolso parcial",
  B_INTEGRAL: "Cenário B — Reembolso integral",
  C_EXCEPCIONAL: "Cenário C — Hipóteses excepcionais",
};

export const LABEL_CENARIO_CURTO: Record<Cenario, string> = {
  A_PARCIAL: "Cenário A",
  B_INTEGRAL: "Cenário B",
  C_EXCEPCIONAL: "Cenário C",
};

export const DESCRICAO_CENARIO: Record<Cenario, string> = {
  A_PARCIAL:
    "Aplica-se quando há cobertura mas tabela contratual limita o reembolso.",
  B_INTEGRAL:
    "Aplica-se em falha grave do plano: urgência, ausência/insuficiência de rede ou descumprimento de tutela.",
  C_EXCEPCIONAL:
    "Aplica-se quando há mera preferência do paciente sem hipótese excepcional reconhecida pelo STJ.",
};

// ============================================================================
// VALORES POR CENÁRIO
// ============================================================================

export interface ValoresCenarioA {
  valorPago: number;
  percentual: number; // 0..1
  reembolso: number;
}

export interface ValoresCenarioB {
  valorPago: number;
  reembolsoBase: number;
  fatorCorrecao: number; // 0..1
  correcao: number;
  reembolsoIntegral: number;
  astreintesDiaria: number;
  astreintesDias: number;
  astreintes: number;
  total: number;
  temLiminarDescumprida: boolean;
}

export interface ValoresCenarioC {
  valorPago: number;
  percentualOtimista: number; // 0..1
  otimista: number;
  pessimista: number; // sempre 0
}

export interface ResultadoReembolso {
  valorPago: number;
  cenarioAplicavel: Cenario;
  valorPrincipal: number; // valor estimado do cenário aplicável
  cenarioA: ValoresCenarioA;
  cenarioB: ValoresCenarioB;
  cenarioC: ValoresCenarioC;
  temLiminarDescumprida: boolean;
}

// ============================================================================
// CLASSIFICAÇÃO DE CENÁRIO
// ============================================================================

export function classificarCenario(
  respostas: RespostasReembolso
): Cenario {
  const { motivo, documentos } = respostas;

  // Sem motivo informado — defaulta para A
  if (!motivo) return "A_PARCIAL";

  // Regra 4: mera preferência pessoal → fora das hipóteses STJ
  if (motivo === "preferencia") return "C_EXCEPCIONAL";

  // Regra 1: falhas graves → integral
  if (
    motivo === "urgencia" ||
    motivo === "cancelamento-unilateral" ||
    motivo === "hospital-recusou"
  ) {
    return "B_INTEGRAL";
  }

  // Regra 2: ausência de rede / negativa → integral se doc forte, parcial senão
  if (motivo === "sem-rede" || motivo === "plano-negou") {
    const documentacaoForte =
      documentos.includes("neg-escrita") ||
      documentos.includes("liminar-favoravel");
    return documentacaoForte ? "B_INTEGRAL" : "A_PARCIAL";
  }

  // Regra 3: rede lotada / sem vaga → parcial
  if (motivo === "rede-lotada") return "A_PARCIAL";

  return "A_PARCIAL";
}

// ============================================================================
// CÁLCULO POR CENÁRIO
// ============================================================================

export function calcularCenarioA(valorPago: number): ValoresCenarioA {
  return {
    valorPago,
    percentual: REEMBOLSO_PERCENTUAL_PARCIAL,
    reembolso: valorPago * REEMBOLSO_PERCENTUAL_PARCIAL,
  };
}

export function calcularCenarioB(
  valorPago: number,
  temLiminarDescumprida: boolean
): ValoresCenarioB {
  const reembolsoBase = valorPago;
  const correcao = reembolsoBase * REEMBOLSO_CORRECAO_INTEGRAL;
  const reembolsoIntegral = reembolsoBase + correcao;
  const astreintes = temLiminarDescumprida
    ? REEMBOLSO_ASTREINTES_DIARIA * REEMBOLSO_ASTREINTES_DIAS_ESTIMADOS
    : 0;

  return {
    valorPago,
    reembolsoBase,
    fatorCorrecao: REEMBOLSO_CORRECAO_INTEGRAL,
    correcao,
    reembolsoIntegral,
    astreintesDiaria: REEMBOLSO_ASTREINTES_DIARIA,
    astreintesDias: REEMBOLSO_ASTREINTES_DIAS_ESTIMADOS,
    astreintes,
    total: reembolsoIntegral + astreintes,
    temLiminarDescumprida,
  };
}

export function calcularCenarioC(valorPago: number): ValoresCenarioC {
  return {
    valorPago,
    percentualOtimista: REEMBOLSO_PERCENTUAL_OTIMISTA_C,
    otimista: valorPago * REEMBOLSO_PERCENTUAL_OTIMISTA_C,
    pessimista: 0,
  };
}

// ============================================================================
// ENTRY POINT
// ============================================================================

const RESULTADO_VAZIO: ResultadoReembolso = {
  valorPago: 0,
  cenarioAplicavel: "A_PARCIAL",
  valorPrincipal: 0,
  cenarioA: {
    valorPago: 0,
    percentual: REEMBOLSO_PERCENTUAL_PARCIAL,
    reembolso: 0,
  },
  cenarioB: {
    valorPago: 0,
    reembolsoBase: 0,
    fatorCorrecao: REEMBOLSO_CORRECAO_INTEGRAL,
    correcao: 0,
    reembolsoIntegral: 0,
    astreintesDiaria: REEMBOLSO_ASTREINTES_DIARIA,
    astreintesDias: REEMBOLSO_ASTREINTES_DIAS_ESTIMADOS,
    astreintes: 0,
    total: 0,
    temLiminarDescumprida: false,
  },
  cenarioC: {
    valorPago: 0,
    percentualOtimista: REEMBOLSO_PERCENTUAL_OTIMISTA_C,
    otimista: 0,
    pessimista: 0,
  },
  temLiminarDescumprida: false,
};

export function calcularResultadoReembolso(
  respostas: RespostasReembolso
): ResultadoReembolso {
  if (!respostas.valorPago) return RESULTADO_VAZIO;

  const valorPago = PONTO_MEDIO_VALOR_PAGO[respostas.valorPago];

  const temLiminarDescumprida =
    respostas.liminarPrazo === "liminar-descumprida" ||
    respostas.situacao === "liminar-descumprida-situacao";

  const cenarioAplicavel = classificarCenario(respostas);
  const cenarioA = calcularCenarioA(valorPago);
  const cenarioB = calcularCenarioB(valorPago, temLiminarDescumprida);
  const cenarioC = calcularCenarioC(valorPago);

  const valorPrincipal =
    cenarioAplicavel === "A_PARCIAL"
      ? cenarioA.reembolso
      : cenarioAplicavel === "B_INTEGRAL"
        ? cenarioB.total
        : cenarioC.otimista;

  return {
    valorPago,
    cenarioAplicavel,
    valorPrincipal,
    cenarioA,
    cenarioB,
    cenarioC,
    temLiminarDescumprida,
  };
}

// ============================================================================
// UTIL
// ============================================================================

export const formatBRL = (v: number): string =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
