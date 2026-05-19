// ============================================================================
// API LEAD — Reembolso Fora da Rede
// Lei 9.656/1998 (art. 12) + CDC + Jurisprudência STJ (3 teses unidas)
// ============================================================================

import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import {
  formatBRL,
  LABEL_CENARIO,
  LABEL_CENARIO_CURTO,
  type Cenario,
} from "@/lib/calculo-reembolso";
import { type NivelDiagnostico } from "@/lib/diagnostico-reembolso";
import {
  LABEL_DOCUMENTO_REEMBOLSO,
  LABEL_LIMINAR_PRAZO,
  LABEL_MOTIVO_FORA_REDE,
  LABEL_SITUACAO_REEMBOLSO,
  LABEL_TENTATIVA_REDE,
  LABEL_TIPO_ATENDIMENTO,
  LABEL_VALOR_PAGO,
  type DocumentoReembolso,
  type LiminarPrazo,
  type MotivoForaRede,
  type SituacaoReembolso,
  type TentativaRede,
  type TipoAtendimento,
  type ValorPago,
} from "@/lib/types";

const sinalizacaoSchema = z.object({
  tipo: z.enum(["critico", "atencao", "positivo"]),
  texto: z.string(),
});

const respostasReembolsoSchema = z.object({
  situacao: z.string().nullable(),
  motivo: z.string().nullable(),
  tentativa: z.string().nullable(),
  documentos: z.array(z.string()),
  valorPago: z.string().nullable(),
  tipoAtendimento: z.string().nullable(),
  liminarPrazo: z.string().nullable(),
});

const diagnosticoPayloadSchema = z.object({
  nivel: z.enum(["FORTE", "MEDIO", "FRACO"]),
  pontuacao: z.number(),
  sinalizacoes: z.array(sinalizacaoSchema),
  respostasOriginais: respostasReembolsoSchema,
});

const cenarioASchema = z.object({
  valorPago: z.number(),
  percentual: z.number(),
  reembolso: z.number(),
});

const cenarioBSchema = z.object({
  valorPago: z.number(),
  reembolsoBase: z.number(),
  fatorCorrecao: z.number(),
  correcao: z.number(),
  reembolsoIntegral: z.number(),
  astreintesDiaria: z.number(),
  astreintesDias: z.number(),
  astreintes: z.number(),
  total: z.number(),
  temLiminarDescumprida: z.boolean(),
});

const cenarioCSchema = z.object({
  valorPago: z.number(),
  percentualOtimista: z.number(),
  otimista: z.number(),
  pessimista: z.number(),
});

const calculoSchema = z.object({
  valorPago: z.number(),
  cenarioAplicavel: z.enum(["A_PARCIAL", "B_INTEGRAL", "C_EXCEPCIONAL"]),
  valorPrincipal: z.number(),
  cenarioA: cenarioASchema,
  cenarioB: cenarioBSchema,
  cenarioC: cenarioCSchema,
  temLiminarDescumprida: z.boolean(),
});

const payloadSchema = z.object({
  nome: z.string().trim().min(3),
  email: z.string().trim().email(),
  whatsapp: z.string().regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/),
  crmOuEspecialidade: z.string().trim().optional(),
  aceiteLgpd: z.literal(true),
  diagnostico: diagnosticoPayloadSchema,
  calculo: calculoSchema,
});

type Payload = z.infer<typeof payloadSchema>;

const NIVEL_VISUAL: Record<
  NivelDiagnostico,
  { icon: string; label: string; cor: string }
> = {
  FORTE: { icon: "🟢", label: "FORTE", cor: "#16a34a" },
  MEDIO: { icon: "🟡", label: "MÉDIO", cor: "#d97706" },
  FRACO: { icon: "⚪", label: "FRACO", cor: "#6b7280" },
};

const CENARIO_VISUAL: Record<Cenario, { cor: string; emoji: string }> = {
  A_PARCIAL: { cor: "#607D8B", emoji: "🟦" },
  B_INTEGRAL: { cor: "#2E7D32", emoji: "🟩" },
  C_EXCEPCIONAL: { cor: "#C62828", emoji: "🟥" },
};

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Payload inválido (JSON malformado)." },
      { status: 400 }
    );
  }

  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Dados inválidos.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const destino = process.env.EMAIL_DESTINO;
  const naoConfigurado =
    !apiKey ||
    !destino ||
    apiKey.startsWith("PLACEHOLDER") ||
    destino.startsWith("PLACEHOLDER");

  if (naoConfigurado) {
    console.warn(
      "[/api/lead] Resend não configurado (RESEND_API_KEY / EMAIL_DESTINO ausentes)."
    );
    if (process.env.NODE_ENV !== "production") {
      console.log("[/api/lead] lead (não enviado, dev):", parsed.data);
      return NextResponse.json({ success: true, simulado: true });
    }
    return NextResponse.json(
      { success: false, error: "Serviço de email não configurado." },
      { status: 503 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { html, assunto } = montarEmail(parsed.data);

    const result = await resend.emails.send({
      from: "Tayah Calculadora <onboarding@resend.dev>",
      to: [destino],
      replyTo: parsed.data.email,
      subject: assunto,
      html,
    });

    if (result.error) {
      console.error("[/api/lead] Resend error:", result.error);
      return NextResponse.json(
        { success: false, error: "Falha ao enviar email." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[/api/lead] Erro inesperado:", err);
    return NextResponse.json(
      { success: false, error: "Erro inesperado ao enviar." },
      { status: 500 }
    );
  }
}

function montarEmail(p: Payload): { html: string; assunto: string } {
  const niv = NIVEL_VISUAL[p.diagnostico.nivel];
  const cenario = p.calculo.cenarioAplicavel;
  const cenarioVis = CENARIO_VISUAL[cenario];
  const cenarioCurto = LABEL_CENARIO_CURTO[cenario];

  const assunto = `💰 Novo lead Reembolso — ${p.nome} — ${cenarioCurto} — ${niv.label}`;

  const dataHora = new Date().toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "long",
    timeStyle: "short",
  });

  const numeroWa = p.whatsapp.replace(/\D/g, "");
  const numeroWaIntl = numeroWa.length === 11 ? `55${numeroWa}` : numeroWa;
  const msgWa = encodeURIComponent(
    `Olá, ${p.nome.split(" ")[0]}! Aqui é da equipe Tayah Advogados — recebemos seu diagnóstico da calculadora de Reembolso Fora da Rede (${cenarioCurto} · resultado ${niv.label}) e gostaríamos de conversar sobre os próximos passos.`
  );
  const linkWa = `https://wa.me/${numeroWaIntl}?text=${msgWa}`;

  const r = p.diagnostico.respostasOriginais;
  const linhasRespostas: Array<{ label: string; valor: string }> = [
    {
      label: "Situação atual",
      valor: lookupLabel(
        r.situacao,
        LABEL_SITUACAO_REEMBOLSO as Record<SituacaoReembolso, string>
      ),
    },
    {
      label: "Motivo de uso fora da rede",
      valor: lookupLabel(
        r.motivo,
        LABEL_MOTIVO_FORA_REDE as Record<MotivoForaRede, string>
      ),
    },
    {
      label: "Tentativa de usar a rede",
      valor: lookupLabel(
        r.tentativa,
        LABEL_TENTATIVA_REDE as Record<TentativaRede, string>
      ),
    },
    {
      label: "Documentação",
      valor: r.documentos.length
        ? r.documentos
            .map(
              (d) =>
                (LABEL_DOCUMENTO_REEMBOLSO as Record<DocumentoReembolso, string>)[
                  d as DocumentoReembolso
                ] || d
            )
            .join(", ")
        : "—",
    },
    {
      label: "Valor pago (faixa)",
      valor: lookupLabel(
        r.valorPago,
        LABEL_VALOR_PAGO as Record<ValorPago, string>
      ),
    },
    {
      label: "Tipo de atendimento",
      valor: lookupLabel(
        r.tipoAtendimento,
        LABEL_TIPO_ATENDIMENTO as Record<TipoAtendimento, string>
      ),
    },
    {
      label: "Liminar / prazo",
      valor: lookupLabel(
        r.liminarPrazo,
        LABEL_LIMINAR_PRAZO as Record<LiminarPrazo, string>
      ),
    },
  ];

  const linhasContato: Array<{ label: string; valorHtml: string }> = [
    { label: "Nome", valorHtml: `<strong>${escapeHtml(p.nome)}</strong>` },
    {
      label: "Email",
      valorHtml: `<a href="mailto:${escapeHtml(
        p.email
      )}" style="color:#8A2A2B;text-decoration:underline;">${escapeHtml(
        p.email
      )}</a>`,
    },
    {
      label: "WhatsApp",
      valorHtml: `<a href="${linkWa}" style="color:#8A2A2B;text-decoration:underline;">${escapeHtml(
        p.whatsapp
      )}</a>`,
    },
  ];
  if (p.crmOuEspecialidade) {
    linhasContato.push({
      label: "Paciente / condição",
      valorHtml: escapeHtml(p.crmOuEspecialidade),
    });
  }

  const c = p.calculo;
  const astreintesAplica = c.cenarioB.astreintes > 0;

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Novo lead — Tayah Calculadora Reembolso Fora da Rede</title>
</head>
<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:'Helvetica Neue',Arial,sans-serif;color:#1A1A1A;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:24px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e5e5e5;max-width:600px;width:100%;">

          <tr>
            <td style="background:#8A2A2B;padding:28px 32px;color:#ffffff;">
              <div style="font-family:Georgia,'Cormorant Garamond',serif;font-size:26px;letter-spacing:0.05em;">
                TAYAH<span style="opacity:0.65;">.</span>
              </div>
              <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;opacity:0.85;margin-top:4px;">
                Advogados · Calculadora Reembolso Fora da Rede
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 32px 4px;color:#666666;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;">
              Novo lead · ${escapeHtml(dataHora)}
            </td>
          </tr>

          <tr>
            <td style="padding:12px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F8F4;border:1px solid ${cenarioVis.cor}55;">
                <tr>
                  <td style="padding:22px 24px;">
                    <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:${niv.cor};font-weight:700;">
                      ${niv.icon} Diagnóstico ${niv.label} · pontuação ${p.diagnostico.pontuacao}
                    </div>
                    <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:${cenarioVis.cor};font-weight:700;margin-top:4px;">
                      ${cenarioVis.emoji} Cenário aplicável · ${escapeHtml(LABEL_CENARIO[cenario])}
                    </div>
                    <div style="font-family:Georgia,'Cormorant Garamond',serif;font-size:34px;color:#2E7D32;margin-top:10px;line-height:1.1;">
                      ${formatBRL(c.valorPrincipal)}
                    </div>
                    <div style="font-size:13px;color:#666666;margin-top:4px;">
                      Valor principal estimado (cenário aplicável)
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:8px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F5;border:1px solid #e5e5e5;">
                <tr>
                  <td style="padding:20px 24px;">
                    <div style="font-family:Georgia,serif;font-size:16px;color:#1A1A1A;font-weight:600;margin-bottom:14px;">
                      📊 Estimativa calculada
                    </div>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;">
                      <tr>
                        <td style="padding:3px 12px 3px 0;color:#666666;">Valor pago estimado:</td>
                        <td style="padding:3px 0;text-align:right;font-weight:600;color:#1A1A1A;">${formatBRL(c.valorPago)}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 12px 3px 0;color:#666666;">Cenário do caso:</td>
                        <td style="padding:3px 0;text-align:right;font-weight:700;color:${cenarioVis.cor};">${cenarioVis.emoji} ${cenarioCurto}</td>
                      </tr>
                    </table>

                    <div style="margin-top:18px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#607D8B;font-weight:700;">▼ Cenário A (parcial — ${Math.round(c.cenarioA.percentual * 100)}%)</div>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;margin-top:4px;">
                      <tr>
                        <td style="padding:3px 12px 3px 18px;color:#666666;">Reembolso estimado:</td>
                        <td style="padding:3px 0;text-align:right;color:#1A1A1A;font-weight:600;">${formatBRL(c.cenarioA.reembolso)}</td>
                      </tr>
                    </table>

                    <div style="margin-top:14px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#2E7D32;font-weight:700;">▼ Cenário B (integral 100% + correção)</div>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;margin-top:4px;">
                      <tr>
                        <td style="padding:3px 12px 3px 18px;color:#666666;">Reembolso integral (base + ${Math.round(c.cenarioB.fatorCorrecao * 100)}% correção):</td>
                        <td style="padding:3px 0;text-align:right;color:#1A1A1A;">${formatBRL(c.cenarioB.reembolsoIntegral)}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 12px 3px 18px;color:#666666;">Astreintes ${astreintesAplica ? `(${formatBRL(c.cenarioB.astreintesDiaria)}/dia × ${c.cenarioB.astreintesDias} dias)` : "(não aplicável)"}:</td>
                        <td style="padding:3px 0;text-align:right;color:${astreintesAplica ? "#d97706" : "#666666"};font-weight:${astreintesAplica ? "600" : "400"};">${astreintesAplica ? formatBRL(c.cenarioB.astreintes) : "—"}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 12px 3px 18px;color:#666666;font-weight:700;">Total Cenário B:</td>
                        <td style="padding:3px 0;text-align:right;color:#2E7D32;font-weight:700;">${formatBRL(c.cenarioB.total)}</td>
                      </tr>
                    </table>

                    <div style="margin-top:14px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#C62828;font-weight:700;">▼ Cenário C (improvável)</div>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;margin-top:4px;">
                      <tr>
                        <td style="padding:3px 12px 3px 18px;color:#666666;">Otimista (${Math.round(c.cenarioC.percentualOtimista * 100)}%):</td>
                        <td style="padding:3px 0;text-align:right;color:#1A1A1A;">${formatBRL(c.cenarioC.otimista)}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 12px 3px 18px;color:#666666;">Pessimista (0%):</td>
                        <td style="padding:3px 0;text-align:right;color:#666666;">${formatBRL(c.cenarioC.pessimista)}</td>
                      </tr>
                    </table>

                    <div style="margin-top:18px;border-top:2px solid ${cenarioVis.cor};padding-top:12px;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;">
                        <tr>
                          <td style="padding:0;color:${cenarioVis.cor};font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">Cenário aplicável ao caso:</td>
                          <td style="padding:0;text-align:right;color:${cenarioVis.cor};font-weight:700;">${cenarioVis.emoji} ${cenarioCurto}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0 0;color:#1A1A1A;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">Valor principal estimado:</td>
                          <td style="padding:6px 0 0;text-align:right;color:#2E7D32;font-weight:700;font-size:16px;">${formatBRL(c.valorPrincipal)}</td>
                        </tr>
                      </table>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 32px 8px;">
              <h2 style="font-family:Georgia,serif;font-size:18px;color:#1A1A1A;margin:0 0 14px;font-weight:600;">Dados de contato</h2>
              <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;">
                ${linhasContato
                  .map(
                    (l) => `
                <tr>
                  <td style="padding:5px 18px 5px 0;color:#666666;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;vertical-align:top;width:140px;">${escapeHtml(
                    l.label
                  )}</td>
                  <td style="padding:5px 0;font-size:14px;vertical-align:top;">${
                    l.valorHtml
                  }</td>
                </tr>`
                  )
                  .join("")}
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:12px 32px 24px;">
              <a href="${linkWa}" style="display:inline-block;background:#16a34a;color:#ffffff;padding:14px 26px;text-decoration:none;font-weight:700;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;">
                💬 Falar com o cliente no WhatsApp
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 8px;">
              <h2 style="font-family:Georgia,serif;font-size:18px;color:#1A1A1A;margin:24px 0 12px;border-top:1px solid #e5e5e5;padding-top:24px;font-weight:600;">Respostas da calculadora</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
                ${linhasRespostas
                  .map(
                    (l) => `
                <tr>
                  <td style="padding:8px 18px 8px 0;color:#666666;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;vertical-align:top;width:170px;">${escapeHtml(
                    l.label
                  )}</td>
                  <td style="padding:8px 0;font-size:14px;vertical-align:top;color:#1A1A1A;">${escapeHtml(
                    l.valor
                  )}</td>
                </tr>`
                  )
                  .join("")}
              </table>
            </td>
          </tr>

          ${
            p.diagnostico.sinalizacoes.length > 0
              ? `
          <tr>
            <td style="padding:0 32px 24px;">
              <h2 style="font-family:Georgia,serif;font-size:18px;color:#1A1A1A;margin:24px 0 12px;border-top:1px solid #e5e5e5;padding-top:24px;font-weight:600;">Sinalizações detectadas</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
                ${p.diagnostico.sinalizacoes
                  .map(
                    (s) => `
                <tr>
                  <td style="padding:7px 0;vertical-align:top;">
                    <span style="display:inline-block;background:${corPorTipo(
                      s.tipo
                    )};color:#ffffff;padding:2px 8px;font-size:10px;letter-spacing:0.15em;text-transform:uppercase;font-weight:700;margin-right:8px;">${escapeHtml(
                      labelTipoSinalizacao(s.tipo)
                    )}</span>
                    <span style="color:#1A1A1A;line-height:1.6;">${escapeHtml(
                      s.texto
                    )}</span>
                  </td>
                </tr>`
                  )
                  .join("")}
              </table>
            </td>
          </tr>`
              : ""
          }

          <tr>
            <td style="padding:28px 32px;background:#1A1A1A;color:#ffffff;">
              <div style="font-family:Georgia,serif;font-size:16px;letter-spacing:0.05em;">
                TAYAH<span style="color:#8A2A2B">.</span>
              </div>
              <div style="font-size:10px;letter-spacing:0.22em;text-transform:uppercase;opacity:0.5;margin-top:6px;">
                Calculadora Reembolso Fora da Rede · ${new Date().getFullYear()}
              </div>
              <div style="font-size:11px;color:#888888;margin-top:14px;line-height:1.6;">
                Email automático gerado pela calculadora de Reembolso Fora da Rede (Lei 9.656/98, art. 12 c/c CDC + jurisprudência STJ). Os dados informados pelo lead são declaratórios — a análise definitiva exige avaliação documental (contrato, notas fiscais, prontuário médico e comunicações com a operadora).
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { html, assunto };
}

function lookupLabel<K extends string>(
  valor: string | null,
  map: Record<K, string>
): string {
  if (!valor) return "—";
  return (map as Record<string, string>)[valor] ?? valor;
}

function corPorTipo(tipo: "critico" | "atencao" | "positivo"): string {
  return tipo === "critico"
    ? "#8A2A2B"
    : tipo === "atencao"
      ? "#d97706"
      : "#16a34a";
}

function labelTipoSinalizacao(
  tipo: "critico" | "atencao" | "positivo"
): string {
  return tipo === "critico"
    ? "Crítico"
    : tipo === "atencao"
      ? "Atenção"
      : "Positivo";
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
