// src/templates/TemplateClassic.jsx
// Shell de ACORFFI: fondo por tema (claro/oscuro), tipografías, barra de progreso
// de scroll en colores de Córdoba, header fijo y footer con guiño a FAMF.

import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useScroll } from "framer-motion";

function joinPath(base, sub) {
  const b = (base || "").replace(/\/+$/, "");
  const s = (sub || "").replace(/^\/+/, "");
  return `${b}/${s}`;
}

function TorreMark({ size = 26, color = "#FFFFFF" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M4 30V14h3v-3h3V8h3V5h3v3h3v3h3v3h3v16Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill="none" />
      <path d="M14 30v-6h4v6" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function Franja() {
  return (
    <div className="flex h-1 w-full overflow-hidden" aria-hidden="true">
      <span className="h-full flex-1" style={{ background: "#8C6B12" }} /><span className="h-full flex-1" style={{ background: "#E2B53C" }} /><span className="h-full flex-1" style={{ background: "#C9A227" }} />
    </div>
  );
}

const FOOTER_NAV = [
  { key: "calendario", label: "Calendario" },
  { key: "modalidades", label: "Modalidades" },
  { key: "resultados", label: "Resultados" },
];

export default function TemplateClassic({ nav, children }) {
  const { slug } = useParams();
  const base = `/f/${slug || "acorffi"}`;
  const logoSrc = `/feds/shared/${(slug || "acorffi").toLowerCase()}.webp`;
  const onLogoErr = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/feds/shared/logo.svg"; };
  const { scrollYProgress } = useScroll();

  // Carga de fuentes sin tocar index.html
  useEffect(() => {
    const id = "acorffi-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  return (
    <div
      style={{
        "--acor-display": "'Space Grotesk', system-ui, sans-serif",
        fontFamily: "'Inter', system-ui, sans-serif",
        background: "var(--acor-bg)",
        color: "var(--acor-ink)",
      }}
      className="min-h-screen"
    >
      {/* Barra de progreso de scroll (colores de Córdoba) */}
      <motion.div
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left"
        style={{ scaleX: scrollYProgress, background: "linear-gradient(90deg, var(--acor-rojo), #FFFFFF, var(--acor-celeste))" }}
        aria-hidden="true"
      />

      {/* Header fijo (se superpone al hero) */}
      {nav}

      {/* Contenido */}
      <main>{children}</main>

      {/* Footer */}
      <footer style={{ background: "#0A1622" }}>
        <Franja />
        <div className="mx-auto max-w-7xl px-5 py-14">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5">
                <img src={logoSrc} onError={onLogoErr} alt="ACORFFI" className="h-12 w-auto object-contain" />
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--acor-oro)" }}>Página oficial de ACORFFI · FAMF</p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
                Asociación Cordobesa de Fisicoculturismo y Fitness. Promovemos el desarrollo del
                deporte, la salud del atleta y la competencia federada en toda la provincia.
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Secciones</div>
              <ul className="mt-4 space-y-2">
                {FOOTER_NAV.map((n) => (
                  <li key={n.key}>
                    <Link to={joinPath(base, n.key)} className="text-sm text-white/70 transition hover:text-white">{n.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Seguinos</div>
              <ul className="mt-4 space-y-2 text-sm text-white/70">
                <li><a href="https://instagram.com/acorffi_2021" target="_blank" rel="noreferrer" className="transition hover:text-white">Instagram · @acorffi_2021</a></li>
                <li><a href="https://www.facebook.com/A.COR.F.FI/" target="_blank" rel="noreferrer" className="transition hover:text-white">Facebook · ACORFFI</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            <span>© {new Date().getFullYear()} ACORFFI · Córdoba, Argentina</span>
            <span>
              Afiliada a <span className="font-semibold" style={{ color: "var(--acor-oro)" }}>FAMF</span> — Federación Argentina de Musculación · Presidente:{" "}
              <span className="text-white/70">Oscar Villareal</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}