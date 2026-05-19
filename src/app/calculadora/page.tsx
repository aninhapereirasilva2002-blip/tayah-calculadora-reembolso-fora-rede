"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ProgressBar from "@/components/ProgressBar";
import StepCard from "@/components/StepCard";
import {
  LABEL_DOCUMENTO_REEMBOLSO,
  LABEL_LIMINAR_PRAZO,
  LABEL_MOTIVO_FORA_REDE,
  LABEL_SITUACAO_REEMBOLSO,
  LABEL_TENTATIVA_REDE,
  LABEL_TIPO_ATENDIMENTO,
  LABEL_VALOR_PAGO,
  RESPOSTAS_REEMBOLSO_VAZIAS,
  STORAGE_KEY_REEMBOLSO,
  type DocumentoReembolso,
  type LiminarPrazo,
  type MotivoForaRede,
  type RespostasReembolso,
  type SituacaoReembolso,
  type TentativaRede,
  type TipoAtendimento,
  type ValorPago,
} from "@/lib/types";

const TOTAL_PASSOS = 7;

const toOptions = <T extends string>(record: Record<T, string>) =>
  (Object.keys(record) as T[]).map((value) => ({
    value,
    label: record[value],
  }));

export default function CalculadoraPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [respostas, setRespostas] = useState<RespostasReembolso>(
    RESPOSTAS_REEMBOLSO_VAZIAS
  );

  const podeAvancar = useMemo(() => {
    switch (step) {
      case 1:
        return respostas.situacao !== null;
      case 2:
        return respostas.motivo !== null;
      case 3:
        return respostas.tentativa !== null;
      case 4:
        return respostas.documentos.length > 0;
      case 5:
        return respostas.valorPago !== null;
      case 6:
        return respostas.tipoAtendimento !== null;
      case 7:
        return respostas.liminarPrazo !== null;
      default:
        return false;
    }
  }, [step, respostas]);

  const avancar = () => {
    if (!podeAvancar) return;
    if (step === TOTAL_PASSOS) {
      try {
        sessionStorage.setItem(
          STORAGE_KEY_REEMBOLSO,
          JSON.stringify(respostas)
        );
      } catch {
        // sessionStorage indisponível — segue assim mesmo
      }
      router.push("/resultado");
      return;
    }
    setDirection(1);
    setStep((s) => s + 1);
  };

  const voltar = () => {
    if (step === 1) return;
    setDirection(-1);
    setStep((s) => s - 1);
  };

  const slideVariants = {
    enter: (dir: 1 | -1) => ({
      x: dir === 1 ? 60 : -60,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: 1 | -1) => ({
      x: dir === 1 ? -60 : 60,
      opacity: 0,
    }),
  };

  return (
    <main className="min-h-screen bg-tayah-cream">
      <div className="mx-auto w-full max-w-[720px] px-4 py-8 md:px-6 md:py-16">
        <div className="rounded-2xl bg-tayah-white p-6 shadow-tayah-card md:p-12">
          <ProgressBar current={step} total={TOTAL_PASSOS} />

          <div className="relative mt-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {step === 1 && (
                  <StepCard
                    question="Qual a sua situação?"
                    type="single"
                    options={toOptions(LABEL_SITUACAO_REEMBOLSO)}
                    value={respostas.situacao}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        situacao: v as SituacaoReembolso,
                      }))
                    }
                  />
                )}

                {step === 2 && (
                  <StepCard
                    question="Por que você precisou usar um hospital/médico fora da rede?"
                    type="single"
                    options={toOptions(LABEL_MOTIVO_FORA_REDE)}
                    value={respostas.motivo}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        motivo: v as MotivoForaRede,
                      }))
                    }
                  />
                )}

                {step === 3 && (
                  <StepCard
                    question="Você tentou usar a rede credenciada antes?"
                    type="single"
                    options={toOptions(LABEL_TENTATIVA_REDE)}
                    value={respostas.tentativa}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        tentativa: v as TentativaRede,
                      }))
                    }
                  />
                )}

                {step === 4 && (
                  <StepCard
                    question="Qual a documentação que você tem do plano?"
                    helper="Marque todos que se aplicam."
                    type="multi"
                    options={toOptions(LABEL_DOCUMENTO_REEMBOLSO)}
                    value={respostas.documentos}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        documentos: v as DocumentoReembolso[],
                      }))
                    }
                  />
                )}

                {step === 5 && (
                  <StepCard
                    question="Qual o valor total que você pagou (ou vai pagar) ao hospital/médico particular?"
                    helper="Inclua tudo: internação + honorários + materiais + exames."
                    type="single"
                    options={toOptions(LABEL_VALOR_PAGO)}
                    value={respostas.valorPago}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        valorPago: v as ValorPago,
                      }))
                    }
                  />
                )}

                {step === 6 && (
                  <StepCard
                    question="Que tipo de atendimento foi realizado?"
                    type="single"
                    options={toOptions(LABEL_TIPO_ATENDIMENTO)}
                    value={respostas.tipoAtendimento}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        tipoAtendimento: v as TipoAtendimento,
                      }))
                    }
                  />
                )}

                {step === 7 && (
                  <StepCard
                    question="O caso envolve descumprimento de liminar OU já está prescrito?"
                    type="single"
                    options={toOptions(LABEL_LIMINAR_PRAZO)}
                    value={respostas.liminarPrazo}
                    onChange={(v) =>
                      setRespostas((r) => ({
                        ...r,
                        liminarPrazo: v as LiminarPrazo,
                      }))
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-between gap-3 border-t border-tayah-border-soft pt-6">
            <button
              type="button"
              onClick={voltar}
              disabled={step === 1}
              className="inline-flex items-center gap-2 rounded-md border-2 border-tayah-border-card bg-tayah-white px-5 py-3 font-sans text-sm font-semibold text-tayah-text-muted transition-colors hover:border-tayah-text-muted hover:text-tayah-text-strong disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-tayah-border-card disabled:hover:text-tayah-text-muted"
            >
              <span aria-hidden>←</span> Voltar
            </button>
            <button
              type="button"
              onClick={avancar}
              disabled={!podeAvancar}
              className="inline-flex items-center gap-2 rounded-md bg-tayah-red px-6 py-3 font-sans text-sm font-semibold text-tayah-white transition-all duration-200 hover:scale-[1.02] hover:bg-tayah-red-dark disabled:cursor-not-allowed disabled:bg-tayah-border-card disabled:text-tayah-text-muted disabled:hover:scale-100 disabled:hover:bg-tayah-border-card"
            >
              {step === TOTAL_PASSOS ? "Ver diagnóstico" : "Próximo"}
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center font-sans text-[11px] leading-relaxed text-tayah-text-muted">
          Suas respostas ficam armazenadas apenas no seu navegador até você
          enviar os dados no final. Estimativa preliminar — não constitui
          parecer jurídico.
        </p>
      </div>
    </main>
  );
}
