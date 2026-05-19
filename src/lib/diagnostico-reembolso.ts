// ============================================================================
// DIAGNÓSTICO REEMBOLSO FORA DA REDE — pontuação 0–100
// Lei 9.656/1998 (art. 12) + CDC + Jurisprudência STJ (3 teses unidas)
// ============================================================================

import {
  type DocumentoReembolso,
  type MotivoForaRede,
  type RespostasReembolso,
  type TentativaRede,
} from "./types";

export type NivelDiagnostico = "FORTE" | "MEDIO" | "FRACO";

export type TipoSinalizacao = "critico" | "atencao" | "positivo";

export interface Sinalizacao {
  tipo: TipoSinalizacao;
  texto: string;
}

export interface DiagnosticoReembolso {
  pontuacao: number;
  nivel: NivelDiagnostico;
  mensagemPrincipal: string;
  sinalizacoes: Sinalizacao[];
  detalhes: {
    pontosJustificativa: number; // peso 40
    pontosTentativa: number; // peso 25
    pontosDocumentacao: number; // peso 35
    pontuacaoBruta: number;
  };
  requisitosAtendidos: number; // 0..3
}

// ============================================================================
// REQUISITO 1 — Justificativa (peso 40)
// ============================================================================

const PONTOS_JUSTIFICATIVA: Record<MotivoForaRede, number> = {
  urgencia: 40,
  "sem-rede": 38,
  "cancelamento-unilateral": 38,
  "plano-negou": 35,
  "hospital-recusou": 35,
  "rede-lotada": 25,
  preferencia: 5,
};

// ============================================================================
// REQUISITO 2 — Tentativa de uso da rede (peso 25)
// ============================================================================

const PONTOS_TENTATIVA: Record<TentativaRede, number> = {
  "negativa-escrita-tentativa": 25,
  "sem-tempo": 25, // não tentou por urgência
  "sem-apto": 22,
  "sem-vaga": 20,
  "negativa-verbal-tentativa": 10,
  "nao-tentou": 5,
};

// ============================================================================
// REQUISITO 3 — Documentação (peso 35, capado)
// ============================================================================

const PONTOS_DOCUMENTO: Record<DocumentoReembolso, number> = {
  "liminar-favoravel": 15,
  "neg-escrita": 12,
  "relatorio-medico": 8,
  "nf-comprovantes": 6,
  "neg-verbal-gravada": 5,
  "apenas-historico": 0,
  "sem-doc": 0,
};

const DOCUMENTACAO_MAX = 35;

// ============================================================================
// HELPERS DE PONTUAÇÃO
// ============================================================================

function pontuarJustificativa(m: MotivoForaRede | null): number {
  if (!m) return 0;
  return PONTOS_JUSTIFICATIVA[m];
}

function pontuarTentativa(t: TentativaRede | null): number {
  if (!t) return 0;
  return PONTOS_TENTATIVA[t];
}

function pontuarDocumentacao(docs: DocumentoReembolso[]): number {
  const total = docs.reduce((acc, d) => acc + (PONTOS_DOCUMENTO[d] ?? 0), 0);
  return Math.min(DOCUMENTACAO_MAX, total);
}

// ============================================================================
// MENSAGEM POR NÍVEL
// ============================================================================

function mensagemPorNivel(nivel: NivelDiagnostico): string {
  switch (nivel) {
    case "FORTE":
      return "Os indicadores apontam alta probabilidade de êxito no pleito de reembolso fora da rede. O motivo informado se enquadra nas hipóteses excepcionais reconhecidas pelo STJ (urgência, ausência/insuficiência de rede, falha grave da operadora ou descumprimento de tutela). Com a documentação que você possui, o caso é compatível com o Cenário B (reembolso integral + correção + eventuais astreintes) ou Cenário A bem-documentado.";
    case "MEDIO":
      return "Há fundamento para pleitear reembolso, mas com pontos de atenção — geralmente relacionados à robustez da prova documental ou à formalização da negativa do plano. Com ajustes pontuais (negativa por escrito, juntada de NF, relatório médico justificando a ida fora da rede), a tese se sustenta. Caso típico do Cenário A (reembolso parcial pela tabela).";
    case "FRACO":
      return "Os indicadores apontam baixa probabilidade de êxito. Em regra, falta justificativa enquadrada nas hipóteses do STJ (urgência, ausência de rede, negativa formal) ou a documentação é insuficiente. O reembolso fora da rede é REGRA DE EXCEÇÃO — fora dessas hipóteses tende a ser negado. Caso compatível com o Cenário C.";
  }
}

// ============================================================================
// SINALIZAÇÕES
// ============================================================================

function gerarSinalizacoes(r: RespostasReembolso): Sinalizacao[] {
  const sin: Sinalizacao[] = [];

  // Justificativa
  if (r.motivo === "preferencia") {
    sin.push({
      tipo: "critico",
      texto:
        "Você usou hospital fora da rede por preferência pessoal — fora das hipóteses do STJ, o reembolso é regra de exceção. Sem urgência, ausência de rede ou negativa formal, a chance de êxito é baixa.",
    });
  } else if (r.motivo === "urgencia") {
    sin.push({
      tipo: "positivo",
      texto:
        "Atendimento foi urgência/emergência — caso típico do Cenário B (reembolso integral). A jurisprudência consolidada reconhece o direito ao reembolso fora da rede quando há risco de vida e necessidade de atendimento imediato.",
    });
  } else if (r.motivo === "cancelamento-unilateral") {
    sin.push({
      tipo: "positivo",
      texto:
        "Plano cancelou cobertura unilateralmente em meio ao tratamento — caso de inadimplemento grave da operadora. Alta chance de êxito no pleito de reembolso integral + indenização por danos morais.",
    });
  } else if (r.motivo === "sem-rede") {
    sin.push({
      tipo: "positivo",
      texto:
        "Plano não tinha hospital credenciado apto para o procedimento — hipótese excepcional consolidada (inexistência/insuficiência da rede). Caso compatível com o Cenário B.",
    });
  } else if (r.motivo === "hospital-recusou") {
    sin.push({
      tipo: "positivo",
      texto:
        "Hospital credenciado recusou o atendimento — equivalente à falha da operadora em garantir rede apta. Caso compatível com o Cenário B.",
    });
  }

  // Tentativa de uso da rede
  if (r.tentativa === "negativa-verbal-tentativa") {
    sin.push({
      tipo: "atencao",
      texto:
        "Negativa do plano foi verbal — peça por escrito antes de judicializar. A negativa formal é prova essencial e abre prazo para ajuizamento com pedido de tutela de urgência.",
    });
  } else if (r.tentativa === "nao-tentou") {
    sin.push({
      tipo: "atencao",
      texto:
        "Você foi direto ao hospital fora da rede sem tentar a credenciada — sem urgência documentada, a operadora pode alegar mera conveniência. Reforce a justificativa com relatório médico.",
    });
  }

  // Documentação
  if (r.documentos.includes("sem-doc") || r.documentos.length === 0) {
    sin.push({
      tipo: "critico",
      texto:
        "Sem documentação específica do caso — junte URGENTE: comunicações com o plano, prontuário, relatório médico e todas as notas fiscais e recibos do hospital particular.",
    });
  } else if (!r.documentos.includes("nf-comprovantes")) {
    sin.push({
      tipo: "critico",
      texto:
        "Sem comprovantes de pagamento (NF/recibos do hospital particular) — sem essa prova, não é possível dimensionar nem pleitear o reembolso. Junte antes de ajuizar.",
    });
  }

  if (r.documentos.includes("liminar-favoravel")) {
    sin.push({
      tipo: "positivo",
      texto:
        "Você já tem decisão judicial favorável — prova robusta. Se o plano descumpre, cabe pleitear majoração de astreintes (multa diária) e, conforme o caso, sequestro de valores.",
    });
  }

  // Liminar descumprida (independente da fonte)
  if (
    r.liminarPrazo === "liminar-descumprida" ||
    r.situacao === "liminar-descumprida-situacao"
  ) {
    sin.push({
      tipo: "positivo",
      texto:
        "Liminar descumprida — possível pleitear astreintes (multa diária acumulada) somadas ao reembolso. Estimativa de R$ 1.000/dia × 60 dias = R$ 60.000, sujeito a arbitramento judicial.",
    });
  }

  // Prescrição
  if (r.liminarPrazo === "prescrito-10a") {
    sin.push({
      tipo: "atencao",
      texto:
        "Despesas com mais de 10 anos — possível discussão de prescrição. O prazo para repetição de indébito é controverso (3 anos pelo CDC ou 10 anos pelo CC). Avaliar caso a caso.",
    });
  }

  return sin;
}

// ============================================================================
// REQUISITOS ATENDIDOS (0..3) — quanto dos 3 pilares está presente
// ============================================================================

export function contarRequisitosAtendidos(r: RespostasReembolso): number {
  let count = 0;

  // Requisito 1 — justificativa válida (motivo enquadrado em hipótese STJ)
  const motivosValidos: MotivoForaRede[] = [
    "urgencia",
    "sem-rede",
    "plano-negou",
    "hospital-recusou",
    "cancelamento-unilateral",
    "rede-lotada",
  ];
  if (r.motivo && motivosValidos.includes(r.motivo)) count++;

  // Requisito 2 — tentativa adequada de uso da rede (ou impossibilidade justificada)
  const tentativaValida: TentativaRede[] = [
    "negativa-escrita-tentativa",
    "sem-tempo",
    "sem-apto",
    "sem-vaga",
  ];
  if (r.tentativa && tentativaValida.includes(r.tentativa)) count++;

  // Requisito 3 — documentação mínima (negativa escrita, liminar, OU relatório médico + NF)
  const docForte =
    r.documentos.includes("neg-escrita") ||
    r.documentos.includes("liminar-favoravel") ||
    (r.documentos.includes("relatorio-medico") &&
      r.documentos.includes("nf-comprovantes"));
  if (docForte) count++;

  return count;
}

// ============================================================================
// ENTRY POINT
// ============================================================================

export function gerarDiagnosticoReembolso(
  r: RespostasReembolso
): DiagnosticoReembolso {
  if (
    !r.situacao ||
    !r.motivo ||
    !r.tentativa ||
    !r.valorPago ||
    !r.tipoAtendimento ||
    !r.liminarPrazo
  ) {
    throw new Error(
      "Respostas incompletas — não é possível gerar diagnóstico."
    );
  }

  const pontosJustificativa = pontuarJustificativa(r.motivo);
  const pontosTentativa = pontuarTentativa(r.tentativa);
  const pontosDocumentacao = pontuarDocumentacao(r.documentos);

  const pontuacaoBruta =
    pontosJustificativa + pontosTentativa + pontosDocumentacao;
  const pontuacao = Math.max(0, Math.min(100, pontuacaoBruta));

  const nivel: NivelDiagnostico =
    pontuacao >= 75 ? "FORTE" : pontuacao >= 45 ? "MEDIO" : "FRACO";

  const sinalizacoes = gerarSinalizacoes(r);
  const mensagemPrincipal = mensagemPorNivel(nivel);
  const requisitosAtendidos = contarRequisitosAtendidos(r);

  return {
    pontuacao,
    nivel,
    mensagemPrincipal,
    sinalizacoes,
    detalhes: {
      pontosJustificativa,
      pontosTentativa,
      pontosDocumentacao,
      pontuacaoBruta,
    },
    requisitosAtendidos,
  };
}
