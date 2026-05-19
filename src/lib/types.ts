// ============================================================================
// SCHEMA — REEMBOLSO FORA DA REDE
// Lei 9.656/1998 (art. 12) + CDC + Jurisprudência STJ (3 teses unidas)
// ============================================================================

export type SituacaoReembolso =
  | "ja-paguei"
  | "pagando-agora"
  | "vou-pagar"
  | "negado-avaliando"
  | "liminar-descumprida-situacao";

export type MotivoForaRede =
  | "urgencia"
  | "sem-rede"
  | "rede-lotada"
  | "plano-negou"
  | "hospital-recusou"
  | "preferencia"
  | "cancelamento-unilateral";

export type TentativaRede =
  | "negativa-escrita-tentativa"
  | "negativa-verbal-tentativa"
  | "sem-apto"
  | "sem-vaga"
  | "nao-tentou"
  | "sem-tempo";

export type DocumentoReembolso =
  | "neg-escrita"
  | "neg-verbal-gravada"
  | "apenas-historico"
  | "liminar-favoravel"
  | "relatorio-medico"
  | "nf-comprovantes"
  | "sem-doc";

export type ValorPago =
  | "ate-10k"
  | "10k-30k"
  | "30k-80k"
  | "80k-200k"
  | "200k-500k"
  | "acima-500k";

export type TipoAtendimento =
  | "internacao-cirurgia"
  | "internacao-clinica"
  | "uti-pronto-socorro"
  | "cirurgia-ambulatorial"
  | "oncologico"
  | "parto-neonatal"
  | "exames-complexos"
  | "tratamento-continuado";

export type LiminarPrazo =
  | "liminar-descumprida"
  | "sem-liminar-3a"
  | "sem-liminar-3-10a"
  | "prescrito-10a"
  | "em-andamento";

export interface RespostasReembolso {
  situacao: SituacaoReembolso | null;
  motivo: MotivoForaRede | null;
  tentativa: TentativaRede | null;
  documentos: DocumentoReembolso[];
  valorPago: ValorPago | null;
  tipoAtendimento: TipoAtendimento | null;
  liminarPrazo: LiminarPrazo | null;
}

export const RESPOSTAS_REEMBOLSO_VAZIAS: RespostasReembolso = {
  situacao: null,
  motivo: null,
  tentativa: null,
  documentos: [],
  valorPago: null,
  tipoAtendimento: null,
  liminarPrazo: null,
};

export const STORAGE_KEY_REEMBOLSO = "tayah:reembolso:respostas";

// Pontos médios do valor pago (Passo 5)
export const PONTO_MEDIO_VALOR_PAGO: Record<ValorPago, number> = {
  "ate-10k": 6_000,
  "10k-30k": 20_000,
  "30k-80k": 55_000,
  "80k-200k": 140_000,
  "200k-500k": 350_000,
  "acima-500k": 750_000,
};

// Astreintes (multa diária × dias estimados de descumprimento)
export const REEMBOLSO_ASTREINTES_DIARIA = 1_000;
export const REEMBOLSO_ASTREINTES_DIAS_ESTIMADOS = 60;

// Percentual médio de reembolso pela tabela contratual (Cenário A)
export const REEMBOLSO_PERCENTUAL_PARCIAL = 0.65;

// Correção monetária estimada sobre reembolso integral (Cenário B)
export const REEMBOLSO_CORRECAO_INTEGRAL = 0.20;

// Cenários otimista/pessimista do Cenário C
export const REEMBOLSO_PERCENTUAL_OTIMISTA_C = 0.50;

// ============================================================================
// LABELS — REEMBOLSO
// ============================================================================

export const LABEL_SITUACAO_REEMBOLSO: Record<SituacaoReembolso, string> = {
  "ja-paguei": "Já paguei e quero recuperar o valor",
  "pagando-agora": "Estou pagando agora durante o tratamento",
  "vou-pagar": "Vou precisar pagar em breve (procedimento marcado)",
  "negado-avaliando":
    "Plano negou e estou avaliando entrar na justiça antes de pagar",
  "liminar-descumprida-situacao":
    "Tenho liminar favorável mas o plano descumpre",
};

export const LABEL_MOTIVO_FORA_REDE: Record<MotivoForaRede, string> = {
  urgencia:
    "Era URGÊNCIA/EMERGÊNCIA (risco de vida, atendimento imediato)",
  "sem-rede":
    "O plano NÃO TINHA hospital credenciado para o procedimento",
  "rede-lotada":
    "A rede credenciada estava lotada/sem vaga em tempo hábil",
  "plano-negou": "O plano NEGOU o procedimento na rede credenciada",
  "hospital-recusou":
    "O hospital credenciado recusou o atendimento por algum motivo",
  preferencia:
    "Médico de confiança do paciente não era credenciado (preferência pessoal)",
  "cancelamento-unilateral":
    "Plano cancelou cobertura unilateralmente em meio ao tratamento",
};

export const LABEL_TENTATIVA_REDE: Record<TentativaRede, string> = {
  "negativa-escrita-tentativa":
    "Sim, e foi formalmente negado/recusado (tenho prova)",
  "negativa-verbal-tentativa":
    "Sim, mas a recusa foi verbal (sem documento)",
  "sem-apto": "Sim, mas não havia hospital apto para o caso",
  "sem-vaga": "Tentei mas não havia vaga / demora seria perigosa",
  "nao-tentou": "Não tentei — fui direto ao não credenciado",
  "sem-tempo": "Não tive tempo (urgência)",
};

export const LABEL_DOCUMENTO_REEMBOLSO: Record<DocumentoReembolso, string> = {
  "neg-escrita": "Negativa expressa POR ESCRITO do plano",
  "neg-verbal-gravada": "Negativa verbal gravada ou testemunhada",
  "apenas-historico": "Apenas histórico de ligações (sem documento)",
  "liminar-favoravel": "Tenho liminar/decisão judicial favorável",
  "relatorio-medico":
    "Tenho relatório médico justificando ida fora da rede",
  "nf-comprovantes":
    "Tenho NF e comprovantes de pagamento ao hospital particular",
  "sem-doc": "Não tenho documentação específica",
};

export const LABEL_VALOR_PAGO: Record<ValorPago, string> = {
  "ate-10k": "Até R$ 10.000",
  "10k-30k": "R$ 10.001 a R$ 30.000",
  "30k-80k": "R$ 30.001 a R$ 80.000",
  "80k-200k": "R$ 80.001 a R$ 200.000",
  "200k-500k": "R$ 200.001 a R$ 500.000",
  "acima-500k": "Acima de R$ 500.000",
};

export const LABEL_TIPO_ATENDIMENTO: Record<TipoAtendimento, string> = {
  "internacao-cirurgia": "Internação hospitalar com cirurgia",
  "internacao-clinica": "Internação clínica (sem cirurgia)",
  "uti-pronto-socorro": "UTI / pronto-socorro / urgência",
  "cirurgia-ambulatorial": "Procedimento cirúrgico ambulatorial",
  oncologico: "Tratamento oncológico (quimio, radio, cirurgia)",
  "parto-neonatal": "Parto / cesariana / atendimento neonatal",
  "exames-complexos": "Exames complexos (PET, ressonância, etc.)",
  "tratamento-continuado": "Tratamento continuado (sessões, terapias)",
};

export const LABEL_LIMINAR_PRAZO: Record<LiminarPrazo, string> = {
  "liminar-descumprida":
    "Sim, tenho liminar descumprida (cabe astreintes/multa diária)",
  "sem-liminar-3a": "Não tem liminar, despesas dos últimos 3 anos",
  "sem-liminar-3-10a":
    "Não tem liminar, despesas de 3 a 10 anos atrás",
  "prescrito-10a":
    "Despesas há mais de 10 anos (verificar prescrição)",
  "em-andamento": "Caso ainda está ocorrendo (não houve fim ainda)",
};
