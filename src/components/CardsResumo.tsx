import { ReactNode } from "react";
import DollarIcon from "@/components/icons/Dollar";
import ScaleIcon from "@/components/icons/Scale";
import WarningIcon from "@/components/icons/Warning";
import {
  formatBRL,
  LABEL_CENARIO_CURTO,
  type Cenario,
  type ResultadoReembolso,
} from "@/lib/calculo-reembolso";
import { type NivelDiagnostico } from "@/lib/diagnostico-reembolso";

interface Props {
  calculo: ResultadoReembolso;
  nivel: NivelDiagnostico;
  requisitosAtendidos: number;
}

const NIVEL_LABEL: Record<NivelDiagnostico, string> = {
  FORTE: "Forte",
  MEDIO: "Médio",
  FRACO: "Fraco",
};

const CENARIO_COR: Record<Cenario, string> = {
  A_PARCIAL: "text-[#607D8B]",
  B_INTEGRAL: "text-tayah-green",
  C_EXCEPCIONAL: "text-[#C62828]",
};

const CENARIO_SUB: Record<Cenario, string> = {
  A_PARCIAL: "Reembolso parcial pela tabela contratual",
  B_INTEGRAL: "Reembolso integral por falha grave da operadora",
  C_EXCEPCIONAL: "Fora das hipóteses excepcionais do STJ",
};

export default function CardsResumo({
  calculo,
  nivel,
  requisitosAtendidos,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card
        label="Valor pago estimado"
        icone={<DollarIcon className="h-4 w-4" />}
        valor={formatBRL(calculo.valorPago)}
        sub="Ponto médio da faixa selecionada"
        valorClassName="text-tayah-text-strong"
      />
      <Card
        label="Cenário do seu caso"
        icone={<ScaleIcon className="h-4 w-4" />}
        valor={LABEL_CENARIO_CURTO[calculo.cenarioAplicavel]}
        sub={CENARIO_SUB[calculo.cenarioAplicavel]}
        valorClassName={CENARIO_COR[calculo.cenarioAplicavel]}
      />
      <Card
        label="Valor estimado principal"
        icone={<DollarIcon className="h-4 w-4" />}
        valor={formatBRL(calculo.valorPrincipal)}
        sub="Estimativa do cenário aplicável"
        valorClassName="text-tayah-text-value"
      />
      <Card
        label="Enquadramento"
        icone={<WarningIcon className="h-4 w-4" />}
        valor={NIVEL_LABEL[nivel]}
        sub={`${requisitosAtendidos} de 3 requisitos atendidos`}
        valorClassName="text-tayah-red"
      />
    </div>
  );
}

function Card({
  label,
  icone,
  valor,
  sub,
  valorClassName,
}: {
  label: string;
  icone: ReactNode;
  valor: string;
  sub: string;
  valorClassName: string;
}) {
  return (
    <article className="rounded-xl border border-tayah-border-card bg-tayah-white p-6 shadow-tayah-card-sm">
      <header className="flex items-center justify-between gap-2">
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[1.5px] text-tayah-text-muted">
          {label}
        </p>
        <span className="text-tayah-text-muted">{icone}</span>
      </header>
      <p
        className={`mt-3 font-serif text-[26px] font-bold leading-tight md:text-[28px] ${valorClassName}`}
      >
        {valor}
      </p>
      <p className="mt-2 font-sans text-xs leading-relaxed text-tayah-text-muted">
        {sub}
      </p>
    </article>
  );
}
