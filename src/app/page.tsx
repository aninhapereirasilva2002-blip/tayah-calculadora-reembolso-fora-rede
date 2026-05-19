import Link from "next/link";
import CheckIcon from "@/components/icons/Check";
import ScaleIcon from "@/components/icons/Scale";

const WHATSAPP_HREF =
  "https://wa.me/5521998917757?text=Ol%C3%A1%2C%20vim%20pela%20calculadora%20de%20reembolso%20fora%20da%20rede";

const BULLETS = [
  "Análise técnica em minutos",
  "3 cenários jurídicos analisados automaticamente",
  "Sem custo · Sem compromisso",
];

const CARDS = [
  {
    valor: "Até 100%",
    label: "Reembolso integral em casos de falha grave da operadora",
  },
  {
    valor: "60–80%",
    label: "Reembolso típico pela tabela contratual em casos comuns",
  },
  {
    valor: "Lei 9.656",
    label: "Art. 12 — base legal para cobertura e reembolso fora da rede",
  },
];

export default function LandingPage() {
  return (
    <main className="bg-tayah-cream">
      <section className="container-tayah py-12 md:py-20">
        <div className="grid gap-12 md:grid-cols-5 md:gap-12 lg:gap-16">
          {/* Coluna esquerda — 60% (3 de 5) */}
          <div className="flex flex-col gap-8 md:col-span-3">
            <span className="inline-flex w-fit items-center gap-2 rounded bg-tayah-red px-4 py-2 font-sans text-[11px] font-semibold uppercase tracking-[2px] text-tayah-white">
              <ScaleIcon className="h-4 w-4" />
              Direito dos Planos de Saúde · 60 anos de tradição
            </span>

            <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-tight text-tayah-text-strong md:text-[56px]">
              Pagou hospital particular porque o plano falhou? Pode{" "}
              <span className="text-tayah-red">RECUPERAR</span> esse valor.
            </h1>

            <p className="font-sans text-base leading-relaxed text-tayah-text-muted md:text-lg">
              Pacientes que precisaram pagar do próprio bolso por internação,
              cirurgia ou tratamento em hospital não credenciado têm direito a
              reembolso — parcial ou integral, dependendo da falha do plano. A
              jurisprudência do STJ reconhece três cenários distintos.
              Calculadora gratuita da Tayah Advogados. Em 2 minutos você
              descobre em qual cenário se enquadra e qual o valor potencial de
              recuperação.
            </p>

            <ul className="flex flex-col gap-3">
              {BULLETS.map((texto) => (
                <li key={texto} className="flex items-center gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tayah-green">
                    <CheckIcon className="h-3.5 w-3.5 text-white" />
                  </span>
                  <span className="font-sans text-base text-tayah-text-strong">
                    {texto}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/calculadora"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-tayah-red px-8 py-4 font-sans text-sm font-semibold text-tayah-white shadow-sm transition-all duration-200 hover:scale-[1.02] hover:bg-tayah-red-dark hover:shadow-md"
              >
                Analisar minha despesa agora
                <span aria-hidden>→</span>
              </Link>
              <Link
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-tayah-red bg-transparent px-8 py-4 font-sans text-sm font-semibold text-tayah-red transition-colors duration-200 hover:bg-tayah-red hover:text-tayah-white"
              >
                Falar com a equipe
              </Link>
            </div>

            <p className="font-sans text-xs text-tayah-text-muted">
              Tayah Advogados · OAB/RJ desde 1965 · Sede em Centro/RJ
            </p>
          </div>

          {/* Coluna direita — 40% (2 de 5) · 3 cards empilhados */}
          <div className="flex flex-col gap-4 md:col-span-2">
            {CARDS.map((card) => (
              <article
                key={card.valor}
                className="rounded-xl border border-tayah-border-card bg-tayah-white p-8 shadow-tayah-card"
              >
                <p className="font-serif text-4xl font-bold leading-none text-tayah-red md:text-5xl">
                  {card.valor}
                </p>
                <p className="mt-3 font-sans text-sm leading-relaxed text-tayah-text-muted">
                  {card.label}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
