// src/pages/fed/Home.jsx
// HOME de ACORFFI. Solo CONTENIDO (header y footer están en el shell).
// Identidad: moderno/limpio + colores de Córdoba + hero cinematográfico con parallax.
// Colores de superficie/texto vía variables CSS -> reaccionan al modo claro/oscuro.
// El hero, el bloque CTA y el footer son oscuros en ambos modos (a propósito).
//
// IMÁGENES: secciones usan /feds/shared/. Cuando tengas las reales de ACORFFI,
// subilas a /public/feds/acorffi/... y cambiá "/feds/shared/" por "/feds/acorffi/".

import React, { useRef, useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "framer-motion";
import getEventos from "../../api/eventos.api.js";

const ACOR = {
  // Acentos (constantes)
  celeste: "#C9A227",
  navy: "#0E3A5A",
  rojo: "#E03A47",
  verde: "#2FA66A",
  oro: "var(--acor-oro)",
  // Superficie / texto (siguen el tema)
  bg: "var(--acor-bg)",
  base: "var(--acor-bg2)",
  surface: "var(--acor-surface)",
  ink: "var(--acor-ink)",
  muted: "var(--acor-muted)",
  plata: "var(--acor-stroke)",
};

const IMG = {
  hero: "/feds/shared/home/image1.jpg",
  evento: "/feds/shared/home/image2.jpg",
  mods: [
    "/feds/shared/galeria/image1.jpg",
    "/feds/shared/galeria/image2.jpg",
    "/feds/shared/galeria/image3.jpg",
    "/feds/shared/galeria/image4.jpg",
    "/feds/shared/home/image3.jpg",
    "/feds/shared/about/image1.jpg",
  ],
  news: [
    "/feds/shared/novedades/image1.jpg",
    "/feds/shared/novedades/image2.jpg",
    "/feds/shared/novedades/image3.jpg",
  ],
};

const ease = [0.22, 1, 0.36, 1];
const stagger = { show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };
const reveal = { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.25 } };

function bgImage(url, fallback) {
  return { backgroundColor: fallback, backgroundImage: `url(${url})`, backgroundSize: "cover", backgroundPosition: "center" };
}

function TorreMark({ size = 18, color = ACOR.celeste }) {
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

function Arrow() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Dumbbell() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 7.5v9M3.5 9.5v5M17.5 7.5v9M20.5 9.5v5M6.5 12h11" /></svg>;
}
function CalIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18M8 2v4M16 2v4" strokeLinecap="round" /></svg>;
}
function ClockIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" strokeLinecap="round" /></svg>;
}
function parseISO(str) {
  const m = String(str || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
function fmtFecha(str) {
  const d = parseISO(str);
  return d ? d.toLocaleDateString("es-AR", { day: "numeric", month: "long" }) : "";
}

/* ---------------- HERO ---------------- */
function Hero({ base }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const videoWrapRef = useRef(null);
  useEffect(() => {
    const vids = videoWrapRef.current ? videoWrapRef.current.querySelectorAll("video") : [];
    const hide = (v) => { v.style.display = "none"; };       // sin video => sin botón de play (queda el póster)
    const play = (v) => {
      const p = v.play();
      if (p && typeof p.then === "function") p.then(() => {}).catch(() => hide(v));
    };
    vids.forEach((v) => {
      v.muted = true;
      v.defaultMuted = true;
      play(v);
      v.addEventListener("loadeddata", () => play(v), { once: true });
      v.addEventListener("canplay", () => play(v), { once: true });
      v.addEventListener("error", () => hide(v), { once: true });
      // respaldo: si a los 2s sigue sin arrancar, ocultar y dejar el póster
      setTimeout(() => { if (v.paused && v.currentTime === 0) hide(v); }, 2000);
    });
    const onTouch = () => vids.forEach((v) => { v.style.display = ""; const p = v.play(); if (p && p.catch) p.catch(() => {}); });
    document.addEventListener("touchstart", onTouch, { once: true, passive: true });
    return () => document.removeEventListener("touchstart", onTouch);
  }, []);

  const stats = [["+250", "atletas"], ["+15", "eventos / año"], ["IFBB", "categorías"]];

  return (
    <section ref={ref} className="relative h-[78svh] min-h-[600px] w-full overflow-hidden" style={{ background: "#08182A" }}>
      {/* Fondo: banner animado de ACORFFI (con parallax) */}
      <motion.div className="absolute inset-0" style={{ y, scale }}>
        <div className="absolute inset-0" aria-hidden="true" style={{ background: "#08182A" }}>
          <div className="absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 42%, rgba(201,162,39,0.20), transparent 62%)" }} />
          <img
            src="/feds/shared/acorffi.webp"
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/feds/shared/logo.svg"; }}
            alt=""
            aria-hidden="true"
            className="absolute left-1/2 top-[38%] h-24 w-auto -translate-x-1/2 -translate-y-1/2 object-contain opacity-90 sm:h-32"
          />
        </div>
        <div
          ref={videoWrapRef}
          className="absolute inset-0"
          dangerouslySetInnerHTML={{
            __html:
              '<video class="absolute inset-0 h-full w-full object-cover object-[center_72%] sm:hidden" autoplay muted loop playsinline webkit-playsinline preload="auto"><source src="/video/acorffi_banner_mobile.mp4" type="video/mp4" /></video>' +
              '<video class="absolute inset-0 hidden h-full w-full object-cover sm:block" autoplay muted loop playsinline webkit-playsinline preload="auto"><source src="/video/acorffi_banner.mp4" type="video/mp4" /></video>',
          }}
        />
        <div className="absolute inset-0 mix-blend-screen" style={{ background: "radial-gradient(55% 50% at 24% 16%, rgba(201,162,39,0.28), transparent 60%)" }} />
      </motion.div>

      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(8,16,26,0.55) 0%, rgba(8,16,26,0) 22%, rgba(8,16,26,0) 48%, rgba(8,16,26,0.62) 78%, rgba(8,16,26,0.95) 100%)" }} />
      <Franja className="absolute inset-x-0 top-0 z-10" />

      <motion.div variants={stagger} initial="hidden" animate="show" style={{ opacity: fade }} className="relative z-20 mx-auto flex h-full max-w-3xl flex-col items-center justify-end px-5 pb-8 text-center md:pb-28">
        <motion.h1 variants={fadeUp} className="text-balance text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-6xl" style={{ fontFamily: "var(--acor-display)", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
          Fisicoculturismo cordobés.
        </motion.h1>

        <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to={`${base}/calendario`} className="inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-95 sm:text-base" style={{ background: ACOR.rojo, boxShadow: "0 14px 34px rgba(224,58,71,0.34)" }}>
            Ver calendario <Arrow />
          </Link>
          <Link to={`${base}/about`} className="inline-flex items-center rounded-2xl px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:text-base" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.28)" }}>
            Conocé la asociación
          </Link>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-10 inline-flex items-center gap-3 rounded-2xl px-5 py-3" style={{ background: "rgba(8,16,26,0.55)", border: "1px solid rgba(201,162,39,0.45)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full" style={{ background: "rgba(201,162,39,0.18)", border: "1px solid rgba(201,162,39,0.5)", color: "#E2B53C" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <div className="text-left">
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">Sitio verificado</div>
            <div className="text-sm font-bold text-white">Página oficial de ACORFFI · FAMF</div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 sm:block">
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} className="flex h-9 w-6 items-start justify-center rounded-full pt-2" style={{ border: "1px solid rgba(255,255,255,0.4)" }}>
          <span className="h-1.5 w-1 rounded-full bg-white/70" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ---------------- PILARES ---------------- */
function Pilares() {
  const items = [
    { t: "Salud del atleta", d: "Preparación responsable y cuidado del deportista, antes y después del escenario.", c: ACOR.verde },
    { t: "Competencia federada", d: "Eventos con reglamento IFBB, jueces y categorías oficiales en toda la provincia.", c: ACOR.celeste },
    { t: "Comunidad", d: "Atletas, entrenadores y clubes que hacen crecer el deporte en Córdoba.", c: ACOR.rojo },
  ];
  return (
    <section style={{ background: ACOR.bg }}>
      <div className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
        <motion.div {...reveal} variants={stagger} className="mb-12 flex flex-col items-start gap-4">
          <motion.span variants={fadeUp} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: ACOR.celeste }}>
            <TorreMark size={18} /> Fuerza con raíz cordobesa
          </motion.span>
          <motion.h2 variants={fadeUp} className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>
            La torre del escudo es nuestro símbolo: fortaleza, orden y crecimiento.
          </motion.h2>
        </motion.div>

        <motion.div {...reveal} variants={stagger} className="grid gap-5 md:grid-cols-3">
          {items.map((it) => (
            <motion.div key={it.t} variants={fadeUp} whileHover={{ y: -6 }} transition={{ duration: 0.3, ease }} className="rounded-3xl p-7" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}` }}>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}>
                <span className="h-3 w-3 rounded-full" style={{ background: it.c }} />
              </span>
              <h3 className="mt-5 text-xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{it.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed" style={{ color: ACOR.muted }}>{it.d}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- LOADER con logo ---------------- */
function Loader({ slug, messages }) {
  const logoSrc = `/feds/shared/${(slug || "acorffi").toLowerCase()}.webp`;
  const onErr = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/feds/shared/logo.svg"; };
  const msgs = messages || ["Buscando competencias…", "Sincronizando fechas…", "Casi listo…"];
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % msgs.length), 1400);
    return () => clearInterval(id);
  }, [msgs.length]);
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative grid h-24 w-24 place-items-center">
        <motion.div className="absolute inset-0 rounded-full" style={{ border: "2px solid transparent", borderTopColor: "#C9A227", borderRightColor: "rgba(201,162,39,0.4)" }} animate={{ rotate: 360 }} transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }} />
        <motion.div className="absolute inset-2 rounded-full" style={{ background: "radial-gradient(circle, rgba(201,162,39,0.28), transparent 70%)", filter: "blur(8px)" }} animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.85, 1.12, 0.85] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
        <motion.img src={logoSrc} onError={onErr} alt="" className="relative h-12 w-auto object-contain" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }} className="mt-5 text-sm font-medium" style={{ color: ACOR.muted }}>{msgs[i]}</motion.p>
      </AnimatePresence>
    </div>
  );
}

/* ---------------- INSCRIPCIONES ABIERTAS ---------------- */
function InscripcionesAbiertas({ base, slug }) {
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let on = true;
    getEventos(slug)
      .then((list) => { if (on) { setEventos(Array.isArray(list) ? list : []); setLoading(false); } })
      .catch(() => { if (on) setLoading(false); });
    return () => { on = false; };
  }, [slug]);

  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const abiertos = eventos.filter((e) => {
    if (e.is_published === false) return false;
    const cierra = parseISO(e.inscription_closes);
    return !cierra || cierra >= hoy;
  });

  return (
    <section style={{ background: ACOR.base }}>
      <div className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
        <motion.div {...reveal} variants={fadeUp} className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: ACOR.oro }}>Inscripciones abiertas</span>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Anotate en las competencias disponibles.</h2>
        </motion.div>

        {loading ? (
          <Loader slug={slug} />
        ) : abiertos.length === 0 ? (
          <div className="rounded-3xl p-10 text-center" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}>
            <p className="text-base font-semibold" style={{ color: ACOR.ink }}>No hay inscripciones abiertas en este momento.</p>
            <p className="mt-1 text-sm" style={{ color: ACOR.muted }}>Mirá el calendario para ver las próximas fechas.</p>
            <Link to={`${base}/calendario`} className="mt-5 inline-block rounded-2xl px-6 py-3 text-sm font-bold transition hover:brightness-95" style={{ background: ACOR.oro, color: "#0E1116" }}>Ver calendario</Link>
          </div>
        ) : (
          <motion.div {...reveal} variants={stagger} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {abiertos.map((e) => {
              const abre = fmtFecha(e.inscription_opens);
              const cierra = fmtFecha(e.inscription_closes);
              const ventana = abre && cierra ? `Del ${abre} al ${cierra}` : cierra ? `Hasta el ${cierra}` : "Abierta";
              const fechaEv = e.date_label || fmtFecha(e.date) || "A confirmar";
              return (
                <motion.div key={e.id} variants={fadeUp} whileHover={{ y: -6 }} transition={{ duration: 0.3, ease }} className="relative overflow-hidden rounded-3xl p-6" style={{ background: "linear-gradient(160deg, #14181F, #0E1116)", border: "1px solid rgba(201,162,39,0.22)" }}>
                  <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: "linear-gradient(90deg, transparent, #C9A227, transparent)" }} />
                  <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider" style={{ background: "rgba(201,162,39,0.14)", color: "#E2B53C", border: "1px solid rgba(201,162,39,0.35)" }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#E2B53C" }} /> Inscripción abierta
                  </span>
                  <h3 className="mt-4 text-2xl font-bold leading-tight text-white" style={{ fontFamily: "var(--acor-display)" }}>{e.title}</h3>
                  <p className="mt-1 text-sm text-white/55">{[e.sede, e.modality].filter(Boolean).join(" · ") || "Categorías IFBB"}</p>
                  <div className="mt-5 space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-white/75"><CalIcon /> <span>Evento: <strong className="text-white">{fechaEv}</strong></span></div>
                    <div className="flex items-center gap-2 text-white/75"><ClockIcon /> <span>Inscripción: <strong style={{ color: "#E2B53C" }}>{ventana}</strong></span></div>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <Link to={`${base}/inscripcion?event=${encodeURIComponent(e.title)}`} className="rounded-xl px-5 py-2.5 text-sm font-bold transition hover:brightness-95" style={{ background: ACOR.oro, color: "#0E1116" }}>Inscribirme</Link>
                    <Link to={`${base}/reglamentos`} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5" style={{ border: "1px solid rgba(255,255,255,0.2)" }}>Ver reglamento</Link>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ---------------- MODALIDADES ---------------- */
function Modalidades({ base }) {
  const mods = ["Bodybuilding", "Classic Physique", "Men's Physique", "Bikini", "Wellness", "Figura"];
  return (
    <section style={{ background: ACOR.bg }}>
      <div className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
        <motion.div {...reveal} variants={stagger} className="mb-12">
          <motion.span variants={fadeUp} className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: ACOR.celeste }}>Categorías IFBB</motion.span>
          <motion.h2 variants={fadeUp} className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Una disciplina, muchas formas de competir.</motion.h2>
        </motion.div>

        <motion.div {...reveal} variants={stagger} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mods.map((m) => (
            <motion.div key={m} variants={fadeUp} whileHover={{ y: -5 }} transition={{ duration: 0.3, ease }}>
              <Link to={`${base}/modalidades`} className="group relative block overflow-hidden rounded-2xl p-6" style={{ background: "linear-gradient(160deg, #14181F, #0E1116)", border: "1px solid rgba(201,162,39,0.16)" }}>
                <div className="absolute inset-x-0 top-0 h-[2px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "linear-gradient(90deg, transparent, #C9A227, transparent)" }} />
                <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: "rgba(201,162,39,0.12)", border: "1px solid rgba(201,162,39,0.3)", color: "#E2B53C" }}>
                  <Dumbbell />
                </span>
                <div className="mt-10 flex items-center justify-between">
                  <span className="text-xl font-bold tracking-tight text-white" style={{ fontFamily: "var(--acor-display)" }}>{m}</span>
                  <span className="grid h-9 w-9 place-items-center rounded-full transition group-hover:translate-x-0.5" style={{ background: "rgba(201,162,39,0.14)", border: "1px solid rgba(201,162,39,0.35)", color: "#E2B53C" }}><Arrow /></span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- CTA FINAL ---------------- */
function CtaFinal({ base }) {
  return (
    <section className="relative overflow-hidden" style={{ background: ACOR.navy }}>
      <img src="/feds/shared/shared/cta/stage.webp" alt="" aria-hidden="true" className="absolute inset-0 hidden h-full w-full object-cover object-bottom sm:block" />
      <img src="/feds/shared/shared/cta/stage_mobile.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-bottom sm:hidden" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(8,28,46,0.78) 0%, rgba(8,28,46,0.42) 38%, rgba(8,28,46,0.55) 70%, rgba(8,28,46,0.92) 100%)" }} />
      <Franja className="absolute inset-x-0 top-0 z-10" />
      <motion.div {...reveal} variants={stagger} className="relative z-10 mx-auto max-w-4xl px-5 py-28 text-center lg:py-36">
        <motion.span variants={fadeUp} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
          <TorreMark size={18} color="#FFFFFF" /> Sumate a ACORFFI
        </motion.span>
        <motion.h2 variants={fadeUp} className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--acor-display)" }}>Tu próximo escenario empieza acá.</motion.h2>
        <motion.p variants={fadeUp} className="mx-auto mt-4 max-w-xl text-base text-white/75">Inscribite en la próxima competencia, revisá los reglamentos y formá parte de la comunidad del fisicoculturismo cordobés.</motion.p>
        <motion.div variants={fadeUp} className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to={`${base}/calendario`} className="rounded-2xl px-7 py-3.5 text-sm font-semibold text-white transition hover:brightness-95 sm:text-base" style={{ background: ACOR.rojo, boxShadow: "0 14px 34px rgba(224,58,71,0.34)" }}>Inscribirme ahora</Link>
          <Link to={`${base}/about`} className="rounded-2xl px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:text-base" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.28)" }}>Contactar</Link>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ---------------- PAGE ---------------- */
export default function Home() {
  const { slug } = useParams();
  const base = `/f/${slug || "acorffi"}`;
  return (
    <>
      <Hero base={base} />
      <Pilares />
      <InscripcionesAbiertas base={base} slug={slug || "acorffi"} />
      <Modalidades base={base} />
      <CtaFinal base={base} />
    </>
  );
}