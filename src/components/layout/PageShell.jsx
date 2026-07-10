import React, { useEffect } from "react";
import { motion } from "framer-motion";

/**
 * PageShell
 * - Aplica título del documento
 * - Aplica theme tokens (CSS variables) para poder skinnear por federación
 * - Mantiene fondo/base estable para performance
 *
 * Props:
 * - title?: string
 * - theme?: object
 * - children: ReactNode
 * - container?: boolean (default false) -> aplica max width + padding
 * - paddingY?: "md" | "lg" (default "lg") -> controla py
 * - animate?: boolean (default true) -> animación de entrada de página
 * - reveal?: boolean (default false) -> activa whileInView (para secciones)
 * - className?: string -> clases extra
 */
export default function PageShell({
  title,
  theme,
  children,
  container = false,
  paddingY = "lg",
  animate = true,
  reveal = false,
  className = "",
}) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  const style = {
    "--fed-primary": theme?.primary || "#ffffff",
    "--fed-surface": theme?.surface || "rgba(255,255,255,0.06)",
    "--fed-border": theme?.border || "rgba(255,255,255,0.10)",
    "--fed-text": theme?.text || "#ffffff",
    "--fed-muted": theme?.muted || "rgba(255,255,255,0.70)",
  };

  const py = paddingY === "md" ? "py-8 md:py-10" : "py-10 md:py-14";
  const wrapperClass = [
    "min-h-screen",
    container ? `mx-auto max-w-6xl px-4 ${py}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // ✅ Animación entrada página
  const pageMotion = animate
    ? {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.25, ease: "easeOut" },
      }
    : {};

  // ✅ Reveal on scroll (para usar en secciones si querés)
  // Nota: esto solo se aplica al wrapper si reveal=true.
  // Para animar secciones individuales, conviene crear un <Reveal /> aparte.
  const revealProps = reveal
    ? {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.3, ease: "easeOut" },
      }
    : {};

  return (
    <motion.div style={style} className={wrapperClass} {...pageMotion} {...revealProps}>
      {children}
    </motion.div>
  );
}
