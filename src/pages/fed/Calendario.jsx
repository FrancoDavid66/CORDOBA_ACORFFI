// src/pages/fed/Calendario.jsx
// Calendario de ACORFFI — lista de torneos (Próximos / Anteriores).
// Lee los eventos desde la API Django (events/?federation=<slug>); si falla,
// usa cfg.eventos como fallback. El botón "Inscribirme" lleva al formulario.

import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import { getFederacionConfig } from "../../federaciones/configs/index.js";
import { getEventos } from "../../api/eventos.api.js";

const ACOR = {
  celeste: "#C9A227",
  celesteSoft: "rgba(201,162,39,0.12)",
  navy: "#0E3A5A",
  rojo: "#E03A47",
  verde: "#2FA66A",
  bg: "var(--acor-bg)",
  base: "var(--acor-bg2)",
  surface: "var(--acor-surface)",
  ink: "var(--acor-ink)",
  muted: "var(--acor-muted)",
  plata: "var(--acor-stroke)",
};
const ease = [0.22, 1, 0.36, 1];
const stagger = { show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } };
const reveal = { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.15 } };

function ymd(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function fmtFecha(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(s || "");
}
function chipParts(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const meses = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
  return { dia: m[3], mes: meses[Number(m[2]) - 1] || "", anio: m[1] };
}
function getInscripcionEstado(hoy, abre, cierra) {
  if (!abre || !cierra) return "SIN_DATOS";
  if (hoy < abre) return "PROXIMA";
  if (hoy > cierra) return "CERRADA";
  return "ABIERTA";
}
function bgImage(url, fallback) {
  return { backgroundColor: fallback, backgroundImage: url ? `url(${url})` : "none", backgroundSize: "cover", backgroundPosition: "center" };
}

const ESTADO = {
  ABIERTA: { tone: "abierta", label: "Inscripción abierta" },
  PROXIMA: { tone: "proxima", label: "Inscripción próxima" },
  CERRADA: { tone: "cerrada", label: "Inscripción cerrada" },
  SIN_DATOS: { tone: "neutral", label: "" },
};

function Badge({ children, tone = "neutral" }) {
  const map = {
    abierta: { bg: "rgba(47,166,106,0.14)", color: "#2FA66A", bd: "rgba(47,166,106,0.32)" },
    proxima: { bg: "rgba(201,162,39,0.14)", color: "#C9A227", bd: "rgba(201,162,39,0.32)" },
    cerrada: { bg: "rgba(224,58,71,0.14)", color: "#E03A47", bd: "rgba(224,58,71,0.32)" },
    neutral: { bg: "transparent", color: "var(--acor-muted)", bd: "var(--acor-stroke)" },
  };
  const s = map[tone] || map.neutral;
  return (
    <span className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold" style={{ background: s.bg, color: s.color, border: `1px solid ${s.bd}` }}>
      {children}
    </span>
  );
}

// API -> shape usado por la UI
function fromApi(e) {
  return {
    id: String(e.id),
    titulo: e.title || "Torneo",
    sede: e.sede || "",
    modalidad: e.modality || "",
    fecha_evento: e.date || "",
    date_label: e.date_label || "",
    poster: e.poster_url || "",
    descripcion: e.description || "",
    info_url: e.external_link || "",
    inscripcion: (e.inscription_opens || e.inscription_closes) ? { abre: e.inscription_opens, cierra: e.inscription_closes } : null,
  };
}
function fromConfig(e) {
  return {
    id: String(e.id),
    titulo: e.titulo || "Torneo",
    sede: e.sede || "",
    modalidad: e.modalidad || "",
    fecha_evento: String(e.fecha_evento || ""),
    date_label: "",
    poster: e.poster || "",
    descripcion: e.descripcion || "",
    info_url: "",
    inscripcion: e.inscripcion || null,
  };
}

function Modal({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div className="fixed inset-0 z-[70]" initial="hidden" animate="show" exit="hidden">
          <motion.div className="absolute inset-0 bg-black/60" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ backdropFilter: "blur(2px)" }} />
          <div className="absolute inset-0 flex items-end justify-center p-4 sm:items-center">
            <motion.div
              className="w-full max-w-2xl overflow-hidden rounded-[28px] shadow-2xl"
              style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease } }}
              exit={{ opacity: 0, y: 14, scale: 0.99, transition: { duration: 0.18 } }}
              role="dialog" aria-modal="true"
            >
              <div className="flex items-center justify-between gap-3 px-5 py-4" style={{ borderBottom: `1px solid ${ACOR.plata}` }}>
                <div className="truncate text-sm font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{title}</div>
                <button onClick={onClose} className="rounded-xl px-3 py-1.5 text-sm font-medium transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink }}>Cerrar</button>
              </div>
              <div className="p-5 sm:p-6">{children}</div>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function PageHero({ base }) {
  return (
    <section className="relative overflow-hidden" style={{ background: "#08182A" }}>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #0A2236 0%, #0E3A5A 60%, #08182A 100%)" }} />
      <div className="absolute inset-0 mix-blend-screen" style={{ background: "radial-gradient(60% 80% at 22% 8%, rgba(201,162,39,0.30), transparent 60%)" }} />
      <img
        src="/feds/shared/acorffi.webp"
        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/feds/shared/logo.svg"; }}
        alt=""
        aria-hidden="true"
        className="absolute right-[5%] top-1/2 hidden h-64 w-auto -translate-y-1/2 object-contain sm:block"
        style={{ opacity: 0.16 }}
      />
      <svg className="absolute inset-x-0 bottom-0 h-20 w-full" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,120 L260,80 L520,120 L780,70 L1040,120 L1300,80 L1440,110 L1440,200 L0,200 Z" fill="#0E3A5A" opacity="0.75" />
        <path d="M0,160 L300,130 L600,165 L900,125 L1200,165 L1440,135 L1440,200 L0,200 Z" fill="#081C30" />
      </svg>
      <div className="absolute inset-x-0 top-0 z-10 flex h-1 w-full overflow-hidden" aria-hidden="true">
        <span className="h-full flex-1" style={{ background: "#8C6B12" }} /><span className="h-full flex-1" style={{ background: "#E2B53C" }} /><span className="h-full flex-1" style={{ background: "#C9A227" }} />
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="relative z-10 mx-auto max-w-7xl px-5 pt-28 pb-14 md:pt-32 md:pb-20">
        <div className="flex items-center gap-2 text-xs text-white/55">
          <Link to={`${base}/home`} className="transition hover:text-white">Inicio</Link>
          <span>/</span>
          <span className="text-white/85">Calendario</span>
        </div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--acor-display)" }}>Calendario de torneos</h1>
        <p className="mt-3 max-w-xl text-base text-white/70 sm:text-lg">Todas las fechas. Tocá un torneo para ver el detalle e inscribirte.</p>
      </motion.div>
    </section>
  );
}

function EventoCard({ hoy, base, e, onOpen, past }) {
  const chip = chipParts(e.fecha_evento);
  const insc = e.inscripcion || null;
  const estado = insc ? getInscripcionEstado(hoy, insc.abre, insc.cierra) : "SIN_DATOS";

  return (
    <motion.div variants={fadeUp} whileHover={{ y: -3 }} transition={{ duration: 0.25, ease }}>
      <div className="flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}`, opacity: past ? 0.7 : 1 }}>
        <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl" style={{ background: past ? ACOR.base : ACOR.celesteSoft, border: `1px solid ${past ? ACOR.plata : "rgba(201,162,39,0.30)"}` }}>
          {chip ? (
            <>
              <span className="text-3xl font-bold leading-none" style={{ fontFamily: "var(--acor-display)", color: past ? ACOR.muted : ACOR.celeste }}>{chip.dia}</span>
              <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: ACOR.muted }}>{chip.mes}</span>
              <span className="text-[10px]" style={{ color: ACOR.muted }}>{chip.anio}</span>
            </>
          ) : (
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={ACOR.celeste} strokeWidth="1.6"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18M8 2v4M16 2v4" strokeLinecap="round" /></svg>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {insc && ESTADO[estado].label ? <div className="mb-2"><Badge tone={ESTADO[estado].tone}>{ESTADO[estado].label}</Badge></div> : null}
          <h3 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{e.titulo}</h3>
          <p className="mt-1 text-sm" style={{ color: ACOR.muted }}>
            {e.date_label && !chip ? `${e.date_label} • ` : ""}{e.sede ? `${e.sede}` : ""}{e.sede && e.modalidad ? " • " : ""}{e.modalidad || ""}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
          {!past ? (
            <Link to={`${base}/inscripcion?event=${encodeURIComponent(e.titulo)}`} className="rounded-xl px-4 py-2 text-center text-sm font-semibold text-white transition hover:brightness-95" style={{ background: ACOR.rojo }}>Inscribirme</Link>
          ) : null}
          <button onClick={() => onOpen(e)} className="rounded-xl px-4 py-2 text-sm font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}>Ver detalles</button>
        </div>
      </div>
    </motion.div>
  );
}

function Loader({ slug, messages }) {
  const logoSrc = `/feds/shared/${(slug || "acorffi").toLowerCase()}.webp`;
  const onErr = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/feds/shared/logo.svg"; };
  const msgs = messages || ["Cargando…"];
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

export default function Calendario() {
  const { slug } = useParams();
  const cfg = useMemo(() => getFederacionConfig(slug), [slug]);
  const base = `/f/${cfg.slug}`;
  const hoy = ymd(new Date());
  const [selected, setSelected] = useState(null);

  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let on = true;
    getEventos(cfg.slug)
      .then((list) => {
        if (!on) return;
        const norm = (list || []).filter((e) => e && e.id).map(fromApi);
        setEventos(norm);
      })
      .catch(() => {})
      .finally(() => { if (on) setLoading(false); });
    return () => { on = false; };
  }, [cfg.slug]);

  const proximos = useMemo(
    () => eventos.filter((e) => !e.fecha_evento || e.fecha_evento >= hoy).sort((a, b) => String(a.fecha_evento).localeCompare(String(b.fecha_evento))),
    [eventos, hoy]
  );
  const pasados = useMemo(
    () => eventos.filter((e) => e.fecha_evento && e.fecha_evento < hoy).sort((a, b) => String(b.fecha_evento).localeCompare(String(a.fecha_evento))),
    [eventos, hoy]
  );

  return (
    <>
      <PageHero base={base} />

      <section style={{ background: ACOR.bg }}>
        <div className="mx-auto max-w-4xl px-5 py-12 md:py-16">
          {loading ? (
            <Loader slug={cfg.slug} messages={["Buscando torneos…", "Sincronizando fechas…", "Casi listo…"]} />
          ) : eventos.length === 0 ? (
            <div className="rounded-3xl p-8 text-center" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}>
              <h2 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Todavía no hay torneos cargados</h2>
              <p className="mt-2 text-sm" style={{ color: ACOR.muted }}>Cuando se publiquen las fechas, van a aparecer acá.</p>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center gap-3">
                <h2 className="text-2xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Próximos torneos</h2>
                <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: ACOR.celesteSoft, color: ACOR.celeste }}>{proximos.length}</span>
              </div>

              {proximos.length === 0 ? (
                <div className="rounded-3xl p-6 text-sm" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}`, color: ACOR.muted }}>No hay torneos próximos por ahora.</div>
              ) : (
                <motion.div {...reveal} variants={stagger} className="space-y-4">
                  {proximos.map((e) => <EventoCard key={e.id} hoy={hoy} base={base} e={e} onOpen={setSelected} />)}
                </motion.div>
              )}

              {pasados.length > 0 ? (
                <div className="mt-12">
                  <h2 className="mb-3 text-xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.muted }}>Torneos anteriores</h2>
                  <motion.div {...reveal} variants={stagger} className="space-y-4">
                    {pasados.map((e) => <EventoCard key={e.id} hoy={hoy} base={base} e={e} onOpen={setSelected} past />)}
                  </motion.div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.titulo || "Detalle"}>
        {selected ? <EventoDetalle base={base} hoy={hoy} evento={selected} /> : null}
      </Modal>
    </>
  );
}

function EventoDetalle({ base, hoy, evento }) {
  const insc = evento.inscripcion || null;
  const estado = insc ? getInscripcionEstado(hoy, insc.abre, insc.cierra) : "SIN_DATOS";
  const isPast = evento.fecha_evento && evento.fecha_evento < hoy;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease }}>
      <div className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: ACOR.celeste }}>{evento.fecha_evento ? fmtFecha(evento.fecha_evento) : (evento.date_label || "")}</div>
            <div className="mt-1 text-sm" style={{ color: ACOR.muted }}>
              {evento.sede ? <span>{evento.sede}</span> : null}
              {evento.sede && evento.modalidad ? <span> • </span> : null}
              {evento.modalidad ? <span>{evento.modalidad}</span> : null}
            </div>
          </div>
          {insc && ESTADO[estado].label ? <Badge tone={ESTADO[estado].tone}>{ESTADO[estado].label}</Badge> : null}
        </div>

        <div className="overflow-hidden rounded-2xl" style={{ border: `1px solid ${ACOR.plata}` }}>
          <div className="relative aspect-[16/9]" style={bgImage(evento.poster, ACOR.navy)}>
            {!evento.poster ? (
              <div className="absolute inset-0 grid place-items-center">
                <svg width="64" height="64" viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ opacity: 0.18 }}>
                  <path d="M4 30V14h3v-3h3V8h3V5h3v3h3v3h3v3h3v16Z" stroke="#FFFFFF" strokeWidth="1" strokeLinejoin="round" fill="none" />
                </svg>
              </div>
            ) : null}
          </div>
        </div>

        {evento.descripcion ? <p className="whitespace-pre-line text-sm leading-relaxed" style={{ color: ACOR.ink }}>{evento.descripcion}</p> : null}

        <div className="flex flex-wrap gap-2">
          {!isPast ? (
            <Link to={`${base}/inscripcion?event=${encodeURIComponent(evento.titulo)}`} className="inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95" style={{ background: ACOR.rojo, boxShadow: "0 10px 26px rgba(224,58,71,0.28)" }}>Ir a inscribirme</Link>
          ) : null}
          {evento.info_url ? (
            <a href={evento.info_url} target="_blank" rel="noreferrer" className="inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}>Más info</a>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}