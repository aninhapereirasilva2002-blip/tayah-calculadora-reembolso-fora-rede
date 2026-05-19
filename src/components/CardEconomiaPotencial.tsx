// Card grande de destaque — Comparativo dos 3 cenários jurídicos
// (Cenário A · parcial / B · integral / C · excepcional)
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

interface SubCardConfig {
  cenario: Cenario;
  cor: string;
  valor: string;
  resumo: string;
  descricao: string;
}

function montarSubCards(c: ResultadoReembolso): SubCardConfig[] {
  return [
    {
      cenario: "A_PARCIAL",
      cor: "#B0BEC5",
      valor: formatBRL(c.cenarioA.reembolso),
      resumo: `${Math.round(c.cenarioA.percentual * 100)}% do valor pago`,
      descricao: DESCRICAO_CENARIO.A_PARCIAL,
    },
    {
      cenario: "B_INTEGRAL",
      cor: "#2E7D32",
      valor: formatBRL(c.cenarioB.total),
      resumo:
        c.cenarioB.astreintes > 0
          ? "100% + correção + astreintes"
          : "100% + correção monetária",
      descricao: DESCRICAO_CENARIO.B_INTEGRAL,
    },
    {
      cenario: "C_EXCEPCIONAL",
      cor: "#C62828",
      valor: `${formatBRL(c.cenarioC.pessimista)} a ${formatBRL(c.cenarioC.otimista)}`,
      resumo: "0 a 50% do valor pago",
      descricao: DESCRICAO_CENARIO.C_EXCEPCIONAL,
    },
  ];
}

export default function CardEconomiaPotencial({ calculo }: Props) {
  const subCards = montarSubCards(calculo);

  return (
    <section
      className="rounded-2xl p-6 md:p-10"
      style={{ backgroundColor: "#D4EDDA" }}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-5 md:gap-6">
        <div className="md:col-span-3">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[1.5px] text-tayah-text-muted">
            Comparativo
          </p>
          <h2 className="mt-2 font-serif text-[28px] font-bold leading-tight text-tayah-text-strong md:text-[34px]">
            Comparação dos 3 cenários jurídicos
          </h2>
          <p className="mt-2 max-w-xl font-sans text-sm leading-relaxed text-tayah-text-muted md:text-base">
            A jurisprudência do STJ reconhece três cenários distintos para o
            reembolso fora da rede. Com base nas suas respostas, identificamos
            em qual deles o seu caso se encaixa.
          </p>
        </div>

        <div className="md:col-span-2 md:text-right">
          <p className="font-sans text-[13px] font-semibold text-tayah-text-strong">
            Fundamento jurídico
          </p>
          <p className="mt-2 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Lei 9.656/1998 · art. 12
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            Jurisprudência 3ª e 4ª Turmas STJ
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-tayah-text-muted">
            CDC · arts. 6º, 14 e 51
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {subCards.map((sc) => {
          const ativo = sc.cenario === calculo.cenarioAplicavel;
          return (
            <article
              key={sc.cenario}
              className={`flex h-full flex-col rounded-xl bg-tayah-white p-6 transition-all ${
                ativo ? "shadow-tayah-card" : "shadow-tayah-card-sm"
              }`}
              style={{
                border: `2px solid ${sc.cor}`,
                outline: ativo ? `2px solid ${sc.cor}` : "none",
                outlineOffset: ativo ? "2px" : undefined,
              }}
            >
              <p
                className="font-sans text-[10px] font-bold uppercase tracking-[1.5px]"
                style={{ color: sc.cor }}
              >
                {LABEL_CENARIO_CURTO[sc.cenario]}
              </p>
              <h3 className="mt-1 font-serif text-[20px] font-medium leading-tight text-tayah-text-strong md:text-[22px]">
                {LABEL_CENARIO[sc.cenario].replace(/^Cenário [A-C] — /, "")}
              </h3>
              <p
                className="mt-4 font-serif text-[24px] font-bold leading-tight md:text-[28px]"
                style={{ color: sc.cor }}
              >
                {sc.valor}
              </p>
              <p className="mt-1 font-sans text-[11px] font-semibold uppercase tracking-[1px] text-tayah-text-muted">
                {sc.resumo}
              </p>
              <p className="mt-4 font-sans text-xs leading-relaxed text-tayah-text-muted">
                {sc.descricao}
              </p>
              {ativo && (
                <p
                  className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-md px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[1.5px] text-tayah-white"
                  style={{ backgroundColor: sc.cor }}
                >
                  <span aria-hidden>●</span> Seu caso
                </p>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <p className="inline-flex items-center gap-3 rounded-md bg-tayah-red px-5 py-3 font-sans text-xs font-bold uppercase tracking-[1.5px] text-tayah-white md:text-sm">
          O seu caso se encaixa no{" "}
          {LABEL_CENARIO[calculo.cenarioAplicavel]}
        </p>
      </div>
    </section>
  );
}
