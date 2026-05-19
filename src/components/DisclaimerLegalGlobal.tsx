"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function DisclaimerLegalGlobal() {
  const [open, setOpen] = useState(false);

  return (
    <section className="border-t border-tayah-white/10 bg-tayah-black">
      <div className="container-tayah py-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="aviso-legal-conteudo"
          className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-widest text-tayah-white/60 transition-colors hover:text-tayah-white"
        >
          <span
            aria-hidden
            className="inline-block leading-none transition-transform duration-200"
            style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
          >
            ▶
          </span>
          Ler aviso legal completo
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="aviso-legal-conteudo"
              key="content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              style={{ overflow: "hidden" }}
            >
              <p className="mt-4 max-w-3xl font-sans text-[11px] leading-relaxed text-tayah-white/55">
                Esta calculadora classifica preliminarmente seu caso em um de
                três cenários jurídicos com base nas respostas informadas. Os
                valores são estimativas e{" "}
                <strong className="text-tayah-white/80">não</strong> consideram
                índices oficiais de correção monetária (manual CJF),
                coparticipação, franquia, dedução de eventuais valores já
                pagos pelo plano, nem o valor exato de astreintes que será
                arbitrado pelo juízo.{" "}
                <strong className="text-tayah-white/80">NÃO</strong>{" "}
                constituem parecer jurídico nem garantia de êxito. O direito
                ao reembolso fora da rede decorre da Lei 9.656/98 (art. 12)
                c/c CDC e jurisprudência STJ, sendo regra de exceção:
                aplica-se em urgência/emergência, inexistência ou
                insuficiência da rede credenciada, falha grave da operadora ou
                descumprimento de tutela. A análise definitiva exige avaliação
                documental (contrato, notas fiscais, prontuário médico,
                comunicações com a operadora). O prazo para repetição de
                indébito pode ser de 3 anos (CDC, art. 27) ou 10 anos (CC,
                art. 205), tema controvertido.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
