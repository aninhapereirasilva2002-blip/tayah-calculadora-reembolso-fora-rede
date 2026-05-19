type Variant = "footer" | "inline";

export default function Disclaimer({ variant = "footer" }: { variant?: Variant }) {
  if (variant === "inline") {
    return (
      <p className="text-xs leading-relaxed text-tayah-gray-300">
        Estimativa preliminar. Não constitui parecer jurídico nem garantia de
        êxito perante o Poder Judiciário.
      </p>
    );
  }

  return (
    <p className="text-xs leading-relaxed text-tayah-gray-300">
      Esta ferramenta classifica preliminarmente seu caso em um de três
      cenários jurídicos com base nas respostas informadas. Não constitui
      parecer jurídico nem garantia de êxito. O direito ao reembolso fora da
      rede decorre da Lei 9.656/98 (art. 12) c/c CDC e jurisprudência STJ,
      sendo regra de exceção — aplica-se em urgência/emergência, inexistência
      ou insuficiência da rede credenciada, falha grave da operadora ou
      descumprimento de tutela.
    </p>
  );
}
