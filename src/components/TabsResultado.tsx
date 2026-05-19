"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  DESCRICAO_CENARIO,
  formatBRL,
  LABEL_CENARIO,
  LABEL_CENARIO_CURTO,
  type Cenario,
  type ResultadoReembolso,
} from "@/lib/calculo-reembolso";

interface Props {
  calculo: ResultadoReembolso;
}

type Tab = "detalhamento" | "memoria";

export default function TabsResultado({ calculo }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("detalhamento");

  return (
    <section className="overflow-hidden rounded-2xl bg-tayah-white shadow-tayah-card">
      <div className="flex">
        <TabButton
          label="📊 Detalhamento do Cenário"
          active={activeTab === "detalhamento"}
          onClick={() => setActiveTab("detalhamento")}
        />
        <TabButton
          label="🧮 Memória de Cálculo"
          active={activeTab === "memoria"}
          onClick={() => setActiveTab("memoria")}
        />
      </div>

      <div className="p-5 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === "detalhamento" ? (
            <motion.div
              key="detalhamento"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <DetalhamentoContent calculo={calculo} />
            </motion.div>
          ) : (
            <motion.div
              key="memoria"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <MemoriaContent calculo={calculo} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex-1 border-b-[3px] px-3 py-4 font-sans text-xs transition-colors md:text-sm ${
        active
          ? "border-tayah-red bg-tayah-white font-semibold text-tayah-text-strong"
          : "border-transparent bg-tayah-cream text-tayah-text-muted hover:bg-tayah-cream-deep"
      }`}
    >
      {label}
    </button>
  );
}

// ============================================================================
// TAB 1 — DETALHAMENTO DO CENÁRIO APLICÁVEL
// ============================================================================

interface LinhaTabela {
  rotulo: string;
  valor: string;
  destaque?: boolean;
  nota?: string;
}

function linhasCenarioA(c: ResultadoReembolso): LinhaTabela[] {
  return [
    { rotulo: "Valor pago particular", valor: formatBRL(c.cenarioA.valorPago) },
    {
      rotulo: "Percentual tabela estimado",
      valor: `${Math.round(c.cenarioA.percentual * 100)}%`,
      nota: "Média entre 50% e 80% conforme tabela contratual",
    },
    {
      rotulo: "Reembolso estimado",
      valor: formatBRL(c.cenarioA.reembolso),
      destaque: true,
    },
    {
      rotulo: "Correção monetária",
      valor: "a apurar",
      nota: "Índice oficial (manual CJF) + juros legais",
    },
  ];
}

function linhasCenarioB(c: ResultadoReembolso): LinhaTabela[] {
  const linhas: LinhaTabela[] = [
    { rotulo: "Valor pago particular", valor: formatBRL(c.cenarioB.valorPago) },
    {
      rotulo: "Reembolso integral (100%)",
      valor: formatBRL(c.cenarioB.reembolsoBase),
    },
    {
      rotulo: `Correção monetária estimada (${Math.round(c.cenarioB.fatorCorrecao * 100)}%)`,
      valor: formatBRL(c.cenarioB.correcao),
    },
  ];

  if (c.cenarioB.astreintes > 0) {
    linhas.push({
      rotulo: "Astreintes (liminar descumprida)",
      valor: formatBRL(c.cenarioB.astreintes),
      nota: `${formatBRL(c.cenarioB.astreintesDiaria)}/dia × ${c.cenarioB.astreintesDias} dias`,
    });
  } else {
    linhas.push({
      rotulo: "Astreintes (se liminar descumprida)",
      valor: "—",
      nota: "Não aplicável neste cenário",
    });
  }

  linhas.push({
    rotulo: "TOTAL POTENCIAL",
    valor: formatBRL(c.cenarioB.total),
    destaque: true,
  });

  return linhas;
}

function linhasCenarioC(c: ResultadoReembolso): LinhaTabela[] {
  return [
    { rotulo: "Valor pago particular", valor: formatBRL(c.cenarioC.valorPago) },
    {
      rotulo: `Cenário otimista (${Math.round(c.cenarioC.percentualOtimista * 100)}%)`,
      valor: formatBRL(c.cenarioC.otimista),
      nota: "Se conseguir provar excepcionalidade",
    },
    {
      rotulo: "Cenário pessimista (0%)",
      valor: formatBRL(c.cenarioC.pessimista),
      nota: "Cenário mais provável fora das hipóteses STJ",
    },
  ];
}

const CENARIO_COR: Record<Cenario, string> = {
  A_PARCIAL: "#607D8B",
  B_INTEGRAL: "#2E7D32",
  C_EXCEPCIONAL: "#C62828",
};

function DetalhamentoContent({ calculo }: { calculo: ResultadoReembolso }) {
  const cenario = calculo.cenarioAplicavel;
  const linhas =
    cenario === "A_PARCIAL"
      ? linhasCenarioA(calculo)
      : cenario === "B_INTEGRAL"
        ? linhasCenarioB(calculo)
        : linhasCenarioC(calculo);

  const valorBadge =
    cenario === "A_PARCIAL"
      ? formatBRL(calculo.cenarioA.reembolso)
      : cenario === "B_INTEGRAL"
        ? formatBRL(calculo.cenarioB.total)
        : `até ${formatBRL(calculo.cenarioC.otimista)}`;

  const corCenario = CENARIO_COR[cenario];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p
            className="font-sans text-[11px] font-bold uppercase tracking-[1.5px]"
            style={{ color: corCenario }}
          >
            {LABEL_CENARIO_CURTO[cenario]} · Cenário aplicável
          </p>
          <h3 className="mt-1 font-serif text-2xl text-tayah-text-strong">
            {LABEL_CENARIO[cenario]}
          </h3>
          <p className="mt-2 max-w-2xl font-sans text-[13px] leading-relaxed text-tayah-text-muted">
            {DESCRICAO_CENARIO[cenario]}
          </p>
        </div>
        <span
          className="inline-flex items-center rounded-md px-3.5 py-2 font-sans text-[11px] font-bold uppercase tracking-wider text-tayah-white"
          style={{ backgroundColor: corCenario }}
        >
          Estimativa: {valorBadge}
        </span>
      </div>

      <p className="mb-2 font-sans text-[11px] italic text-tayah-text-muted md:hidden">
        Deslize horizontalmente para ver toda a tabela →
      </p>

      <div className="overflow-x-auto rounded-lg border border-tayah-border-soft">
        <table className="w-full min-w-[520px] border-collapse text-left font-sans text-[13px]">
          <thead>
            <tr style={{ backgroundColor: "#8A2A2B" }}>
              <Th>Componente</Th>
              <Th align="right">Valor</Th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l, i) => (
              <tr
                key={l.rotulo}
                className="border-t border-tayah-border-soft"
                style={{
                  backgroundColor: l.destaque
                    ? "#D4EDDA"
                    : i % 2 === 0
                      ? "#FFFFFF"
                      : "#E8F4ED",
                }}
              >
                <td className="px-3.5 py-3.5 align-top">
                  <p
                    className={`font-semibold ${l.destaque ? "text-tayah-text-strong" : "text-tayah-text-strong"}`}
                  >
                    {l.rotulo}
                  </p>
                  {l.nota && (
                    <p className="mt-0.5 font-sans text-[11px] text-tayah-text-muted">
                      {l.nota}
                    </p>
                  )}
                </td>
                <td
                  className={`px-3.5 py-3.5 text-right align-top font-mono font-bold ${
                    l.destaque
                      ? "text-tayah-green"
                      : l.valor === "—"
                        ? "text-tayah-text-muted"
                        : "text-tayah-text-strong"
                  }`}
                >
                  {l.valor}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {cenario === "C_EXCEPCIONAL" && (
        <p className="mt-3 rounded-md border border-tayah-red/30 bg-tayah-cream-deep p-3 font-sans text-xs italic leading-relaxed text-tayah-text-strong">
          <strong className="not-italic">Nota:</strong> caso fora das hipóteses
          excepcionais reconhecidas pelo STJ (urgência, ausência/insuficiência
          de rede, falha grave da operadora). Baixa chance de êxito sem
          fundamentação adicional.
        </p>
      )}

      <p className="mt-3 font-sans text-xs italic text-tayah-text-muted">
        Estimativa preliminar. Não considera índices oficiais de correção
        monetária (manual CJF), coparticipação, franquia, dedução de valores já
        pagos pelo plano, nem o valor exato de astreintes que será arbitrado
        pelo juízo.
      </p>
    </div>
  );
}

function Th({
  children,
  align,
}: {
  children: React.ReactNode;
  align?: "left" | "right" | "center";
}) {
  const alignClass =
    align === "right"
      ? "text-right"
      : align === "center"
        ? "text-center"
        : "text-left";
  return (
    <th
      className={`px-3.5 py-3 font-semibold uppercase tracking-wider text-[11px] text-tayah-white ${alignClass}`}
    >
      {children}
    </th>
  );
}

// ============================================================================
// TAB 2 — MEMÓRIA DE CÁLCULO (4 passos)
// ============================================================================

function MemoriaContent({ calculo }: { calculo: ResultadoReembolso }) {
  const c = calculo;
  const cenario = c.cenarioAplicavel;

  const passo3 =
    cenario === "A_PARCIAL"
      ? `CÁLCULO — Cenário A · Reembolso parcial (tabela contratual)

  Valor pago × Percentual médio da tabela
  ${formatBRL(c.cenarioA.valorPago)} × ${Math.round(c.cenarioA.percentual * 100)}%
  = ${formatBRL(c.cenarioA.reembolso)}

Fundamento: cobertura formal existe, mas a tabela limita o valor.
Decisão STJ — 3ª Turma (jan/2025) e jurisprudência consolidada.`
      : cenario === "B_INTEGRAL"
        ? `CÁLCULO — Cenário B · Reembolso integral

  Reembolso base (100%):
  ${formatBRL(c.cenarioB.valorPago)} × 100%
  = ${formatBRL(c.cenarioB.reembolsoBase)}

  Correção monetária estimada (${Math.round(c.cenarioB.fatorCorrecao * 100)}%):
  ${formatBRL(c.cenarioB.reembolsoBase)} × ${c.cenarioB.fatorCorrecao.toFixed(2)}
  = ${formatBRL(c.cenarioB.correcao)}

  Reembolso integral (base + correção):
  = ${formatBRL(c.cenarioB.reembolsoIntegral)}

Fundamento: falha grave da operadora — 4ª Turma STJ (caso recém-nascido
em hospital não credenciado). Reembolso 100% das despesas.`
        : `CÁLCULO — Cenário C · Hipóteses excepcionais

  Otimista (50%):
  ${formatBRL(c.cenarioC.valorPago)} × ${Math.round(c.cenarioC.percentualOtimista * 100)}%
  = ${formatBRL(c.cenarioC.otimista)}

  Pessimista (0%):
  = ${formatBRL(c.cenarioC.pessimista)}

Fundamento: Segunda Seção STJ — reembolso fora da rede é REGRA DE
EXCEÇÃO. Aplica-se apenas em urgência/emergência ou inexistência/
insuficiência de rede. Fora dessas hipóteses, tende a ser negado
(mera conveniência do paciente).`;

  const passo4 =
    cenario === "B_INTEGRAL" && c.cenarioB.astreintes > 0
      ? `ASTREINTES (multa diária por descumprimento de liminar)

  Valor diário estimado:   ${formatBRL(c.cenarioB.astreintesDiaria)}
  Dias de descumprimento:  ${c.cenarioB.astreintesDias} dias (estimativa)

ASTREINTES ACUMULADAS:
  ${formatBRL(c.cenarioB.astreintesDiaria)} × ${c.cenarioB.astreintesDias} dias
  = ${formatBRL(c.cenarioB.astreintes)}

TOTAL POTENCIAL DO CENÁRIO B:
  Reembolso integral + Astreintes
  = ${formatBRL(c.cenarioB.reembolsoIntegral)} + ${formatBRL(c.cenarioB.astreintes)}
  = ${formatBRL(c.cenarioB.total)}

Fundamento: art. 537 CPC. Valor sujeito a arbitramento pelo juízo.
Pode ser cumulado com sequestro de valores (BacenJud) para garantir
o cumprimento.`
      : cenario === "B_INTEGRAL"
        ? `Astreintes não aplicáveis a este cenário.

Aplicam-se quando há liminar/tutela favorável que o plano descumpre.
Caso isso ocorra durante o processo, é possível pleitear:
  · multa diária de R$ 1.000 (ou mais, conforme arbitramento)
  · majoração progressiva
  · sequestro/bloqueio de valores

TOTAL POTENCIAL DO CENÁRIO B (sem astreintes):
  = ${formatBRL(c.cenarioB.total)}`
        : `Adicionais não aplicáveis neste cenário.

A correção monetária pelo índice oficial (manual CJF) e os juros
legais serão apurados na fase judicial e podem ser pleiteados sobre
o valor principal definido.`;

  return (
    <div className="space-y-4">
      <PassoCard titulo="Passo 1 — Identificação do valor pago">
        {`Faixa de valor selecionada (Passo 5 da calculadora)
Ponto médio aplicado:    ${formatBRL(c.valorPago)}

(Estimativa preliminar. A base de cálculo definitiva será o
somatório de notas fiscais, recibos do hospital particular,
honorários médicos, materiais e exames juntados aos autos.)`}
      </PassoCard>

      <PassoCard titulo="Passo 2 — Análise da justificativa (qual cenário se aplica)">
        {`Cenário identificado:    ${LABEL_CENARIO[cenario]}

Critério: o motivo informado para uso de hospital fora da rede
foi cruzado com a documentação disponível, conforme jurisprudência
consolidada do STJ:

  · Cenário A — cobertura existe mas tabela contratual limita
  · Cenário B — falha grave do plano (urgência, ausência de rede,
                negativa formal documentada, cancelamento unilateral
                ou recusa do hospital credenciado)
  · Cenário C — uso por mera conveniência/preferência, fora das
                hipóteses excepcionais reconhecidas pelo STJ`}
      </PassoCard>

      <PassoCard titulo="Passo 3 — Cálculo do reembolso conforme cenário aplicável">
        {passo3}
      </PassoCard>

      <PassoCard titulo="Passo 4 — Adicionais (correção, astreintes se houver)">
        {passo4}
      </PassoCard>

      <p className="mt-2 font-sans text-[12px] italic leading-relaxed text-tayah-text-muted">
        <strong className="not-italic">Nota técnica:</strong> Cálculos não
        consideram: (i) índices oficiais de correção monetária (manual CJF) ou
        juros legais a contar da citação/desembolso; (ii) eventual
        coparticipação, franquia ou dedução de valores já pagos pelo plano;
        (iii) o valor exato das astreintes, que é arbitrado pelo juízo. O
        prazo para repetição de indébito é controverso (3 anos pelo CDC, art.
        27, ou 10 anos pelo CC, art. 205).
      </p>
    </div>
  );
}

function PassoCard({
  titulo,
  children,
}: {
  titulo: string;
  children: string;
}) {
  return (
    <div className="rounded-lg border-l-4 border-tayah-red bg-tayah-white p-6 shadow-tayah-card-sm">
      <h4 className="font-serif text-xl font-medium text-tayah-text-strong">
        {titulo}
      </h4>
      <div
        className="mt-4 overflow-x-auto rounded-md p-4"
        style={{ backgroundColor: "#F1F8F4" }}
      >
        <pre className="whitespace-pre font-mono text-[12px] leading-relaxed text-tayah-text-strong md:text-[13px]">
          {children}
        </pre>
      </div>
    </div>
  );
}
