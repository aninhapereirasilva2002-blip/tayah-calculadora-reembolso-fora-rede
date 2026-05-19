import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt =
  "Calculadora de Reembolso Fora da Rede · Tayah Advogados";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#D4EDDA",
          padding: "80px 100px",
          position: "relative",
          fontFamily: "serif",
        }}
      >
        {/* Acento vermelho vertical à esquerda */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 8,
            height: "100%",
            backgroundColor: "#8A2A2B",
          }}
        />

        {/* Brilho sutil no canto */}
        <div
          style={{
            position: "absolute",
            top: -200,
            right: -200,
            width: 600,
            height: 600,
            borderRadius: 9999,
            backgroundColor: "#8A2A2B",
            opacity: 0.12,
            filter: "blur(60px)",
          }}
        />

        {/* Eyebrow */}
        <div
          style={{
            display: "flex",
            color: "#8A2A2B",
            fontSize: 22,
            letterSpacing: 6,
            textTransform: "uppercase",
            fontWeight: 800,
            marginBottom: 48,
            fontFamily: "sans-serif",
          }}
        >
          Tayah Advogados · Direito dos Planos de Saúde
        </div>

        {/* Título principal */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            color: "#1A1A1A",
            fontSize: 64,
            lineHeight: 1.04,
            fontWeight: 700,
            letterSpacing: -2,
          }}
        >
          <div style={{ display: "flex" }}>
            Pagou hospital particular?
          </div>
          <div style={{ display: "flex", marginTop: 8 }}>
            Pode
            <span style={{ color: "#8A2A2B", marginLeft: 22 }}>
              RECUPERAR
            </span>
          </div>
        </div>

        {/* Subtítulo (alinhado ao rodapé) */}
        <div
          style={{
            display: "flex",
            marginTop: "auto",
            color: "rgba(26,26,26,0.78)",
            fontSize: 26,
            lineHeight: 1.35,
            maxWidth: 920,
            fontWeight: 400,
            fontFamily: "sans-serif",
          }}
        >
          <span>
            Lei 9.656/98 · art. 12 · STJ ·{" "}
            <span style={{ color: "#1A1A1A", fontWeight: 700 }}>
              3 cenários de reembolso
            </span>{" "}
            (parcial · integral · excepcional).
          </span>
        </div>

        {/* Brand mark inferior direito */}
        <div
          style={{
            position: "absolute",
            right: 100,
            bottom: 60,
            display: "flex",
            color: "#1A1A1A",
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: 3,
          }}
        >
          TAYAH
          <span style={{ color: "#8A2A2B" }}>.</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
