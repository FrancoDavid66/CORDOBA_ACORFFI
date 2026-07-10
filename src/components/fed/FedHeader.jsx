// src/components/fed/FedHeader.jsx
// Header de ACORFFI — fijo, transparente sobre el hero y sólido al scrollear.
// Incluye toggle de tema  (claro/oscuro). Colores por variables CSS (reaccionan al tema).
// Mantiene la firma de props { cfg, base, navItems }.

import React, { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "../theme/ThemeProvider.jsx";

const CELESTE_SOFT = "rgba(201,162,39,0.12)";

function joinPath(base, sub) {
  const b = (base || "").replace(/\/+$/, "");
  const s = (sub || "").replace(/^\/+/, "");
  return `${b}/${s}`;
}

function TorreMark({ size = 22, color = "var(--acor-celeste)" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M4 30V14h3v-3h3V8h3V5h3v3h3v3h3v3h3v16Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" fill="none" />
      <path d="M14 30v-6h4v6" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function Franja({ className = "" }) {
  return (
    <div className={`flex h-1 w-full overflow-hidden ${className}`} aria-hidden="true">
      <span className="h-full flex-1" style={{ background: "#8C6B12" }} /><span className="h-full flex-1" style={{ background: "#E2B53C" }} /><span className="h-full flex-1" style={{ background: "#C9A227" }} />
    </div>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function ThemeToggle({ scrolled }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className="grid h-10 w-10 place-items-center rounded-xl transition"
      style={{
        background: scrolled ? CELESTE_SOFT : "rgba(255,255,255,0.12)",
        border: `1px solid ${scrolled ? "var(--acor-stroke)" : "rgba(255,255,255,0.25)"}`,
        color: scrolled ? "var(--acor-ink)" : "#FFFFFF",
      }}
    >
      <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.25 }} className="grid place-items-center">
        {isDark ? <SunIcon /> : <MoonIcon />}
      </motion.span>
    </button>
  );
}

export default function FedHeader({ cfg, base, navItems }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [open]);

  const items = navItems || [];
  const logoSrc = cfg?.logo || `/feds/shared/${(cfg?.slug || "logo").toLowerCase()}.webp`;
  const onLogoErr = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/feds/shared/logo.svg"; };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div
        className="transition-all duration-300"
        style={{
          background: scrolled ? "var(--acor-header)" : "transparent",
          backdropFilter: scrolled ? "saturate(180%) blur(12px)" : "none",
          borderBottom: `1px solid ${scrolled ? "var(--acor-stroke)" : "transparent"}`,
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
          {/* Brand */}
          <Link to={joinPath(base, "home")} className="flex min-w-0 items-center gap-2.5" aria-label="Ir al inicio">
            <img src={logoSrc} onError={onLogoErr} alt={cfg?.name || "ACORFFI"} className="h-11 w-auto object-contain" />
            <span className="min-w-0 leading-none">
              <span className="block text-[18px] font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: scrolled ? "var(--acor-ink)" : "#FFFFFF" }}>
                ACORFFI
              </span>
              <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.18em]" style={{ color: scrolled ? "var(--acor-muted)" : "rgba(255,255,255,0.75)" }}>
                (Oficial FAMF)
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación">
            {items.map((item) => (
              <NavLink
                key={item.key}
                to={joinPath(base, item.key)}
                end={item.key === "home"}
                className="rounded-lg px-3 py-2 text-sm font-medium transition"
                style={({ isActive }) => ({
                  color: isActive ? "var(--acor-celeste)" : scrolled ? "var(--acor-ink)" : "rgba(255,255,255,0.88)",
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Acciones */}
          <div className="flex items-center gap-2">
            <ThemeToggle scrolled={scrolled} />
            <Link
              to={joinPath(base, "calendario")}
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 sm:inline-flex"
              style={{ background: "var(--acor-rojo)", boxShadow: "0 10px 26px rgba(224,58,71,0.30)" }}
            >
              Inscribirme
            </Link>

            <button
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
              className="grid h-10 w-10 place-items-center rounded-xl lg:hidden"
              style={{
                background: scrolled ? CELESTE_SOFT : "rgba(255,255,255,0.12)",
                border: `1px solid ${scrolled ? "var(--acor-stroke)" : "rgba(255,255,255,0.25)"}`,
                color: scrolled ? "var(--acor-ink)" : "#FFFFFF",
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
        <Franja className={scrolled ? "opacity-100" : "opacity-0"} />
      </div>

      {/* Drawer mobile */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/50" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 right-0 z-50 w-[80%] max-w-xs p-5"
              style={{ background: "var(--acor-surface)", borderLeft: "1px solid var(--acor-stroke)" }}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <img src={logoSrc} onError={onLogoErr} alt={cfg?.name || "ACORFFI"} className="h-8 w-auto object-contain" />
                  <span className="text-[17px] font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: "var(--acor-ink)" }}>ACORFFI</span>
                </span>
                <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="grid h-9 w-9 place-items-center rounded-lg" style={{ border: "1px solid var(--acor-stroke)", color: "var(--acor-ink)" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg>
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {items.map((item) => (
                  <NavLink
                    key={item.key}
                    to={joinPath(base, item.key)}
                    end={item.key === "home"}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 text-[15px] font-medium"
                    style={({ isActive }) => ({ color: isActive ? "var(--acor-celeste)" : "var(--acor-ink)", background: isActive ? CELESTE_SOFT : "transparent" })}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <Link to={joinPath(base, "calendario")} onClick={() => setOpen(false)} className="mt-4 block rounded-xl px-4 py-3 text-center text-sm font-semibold text-white" style={{ background: "var(--acor-rojo)" }}>
                Inscribirme
              </Link>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}