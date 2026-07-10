// src/pages/fed/About.jsx
// Nosotros (institucional) de ACORFFI — reskin con identidad de marca (tema claro/oscuro).
// Mantiene la lógica: carga about.json (shared -> local -> inline), hero, bloques
// (misión/visión/valores), comisión directiva, contacto y CTA final.

import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getFederacionConfig } from "../../federaciones/configs/index.js";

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
const stagger = { show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } } };
const fadeUp = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } };
const reveal = { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.2 } };

function buildFedAssetUrl(slug, relPath) {
  if (!relPath) return "";
  const clean = String(relPath).replace(/^\/+/, "");
  return `/feds/${slug}/${clean}`;
}
async function fetchJson(url, signal) {
  const res = await fetch(url, { signal, cache: "force-cache", headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}
function resolveImage(slug, raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/feds/")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("shared/")) return `/feds/${s.replace(/^\/+/, "")}`;
  return buildFedAssetUrl(slug, s);
}

const FALLBACK_INLINE = {
  title: "Nosotros",
  subtitle: "Quiénes somos, qué hacemos y cómo trabajamos en Córdoba.",
  hero: {
    badge: "Institucional",
    headline: "Asociación Cordobesa de Fisicoculturismo y Fitness",
    lead: "Promovemos el fisicoculturismo y el fitness federado en Córdoba: torneos organizados, reglamentos claros y acompañamiento a atletas, jueces y gimnasios. Afiliada a FAMF e IFBB.",
    image: null,
  },
  summary: "ACORFFI coordina la actividad provincial: calendario, fiscalización, categorías y comunicación oficial.",
  blocks: [
    { id: "mision", title: "Misión", body: "Organizar y potenciar el fisicoculturismo y el fitness de manera transparente, saludable y accesible." },
    { id: "vision", title: "Visión", body: "Ser una referencia en Córdoba por la organización, el desarrollo de atletas y una comunidad que crece torneo a torneo." },
    { id: "valores", title: "Valores", list: ["Deportividad y respeto", "Salud y entrenamiento responsable", "Transparencia y orden", "Formación de atletas y jueces"] },
  ],
  board: {
    title: "Comisión Directiva",
    note: "Editá roles y nombres desde el JSON.",
    members: [
      { role: "Presidencia", name: "Nombre Apellido" },
      { role: "Vicepresidencia", name: "Nombre Apellido" },
      { role: "Secretaría", name: "Nombre Apellido" },
      { role: "Tesorería", name: "Nombre Apellido" },
    ],
  },
  contact: {
    title: "Contacto",
    channels: [
      { label: "Email", value: "contacto@acorffi.com", href: "mailto:contacto@acorffi.com" },
      { label: "WhatsApp", value: "+54 9 351 000-0000", href: "https://wa.me/5493510000000" },
      { label: "Instagram", value: "@acorffi", href: "https://instagram.com/" },
    ],
    location: { label: "Sede", value: "Córdoba, Argentina" },
  },
  cta: {
    title: "¿Querés competir con nosotros?",
    body: "Mirá el calendario, revisá modalidades y reglamentos, e inscribite cuando se abran las fechas.",
    actions: [
      { label: "Ver Calendario", to: "calendario", variant: "primary" },
      { label: "Ver Modalidades", to: "modalidades", variant: "secondary" },
    ],
  },
};

function normalizeAboutPayload(data) {
  if (!data || typeof data !== "object") return FALLBACK_INLINE;
  const merged = {
    ...FALLBACK_INLINE,
    ...data,
    hero: { ...FALLBACK_INLINE.hero, ...(data.hero || {}) },
    board: { ...FALLBACK_INLINE.board, ...(data.board || {}) },
    contact: { ...FALLBACK_INLINE.contact, ...(data.contact || {}) },
    cta: { ...FALLBACK_INLINE.cta, ...(data.cta || {}) },
  };
  merged.blocks = Array.isArray(merged.blocks) ? merged.blocks : FALLBACK_INLINE.blocks;
  merged.board.members = Array.isArray(merged.board?.members) ? merged.board.members : FALLBACK_INLINE.board.members;
  merged.contact.channels = Array.isArray(merged.contact?.channels) ? merged.contact.channels : FALLBACK_INLINE.contact.channels;
  merged.cta.actions = Array.isArray(merged.cta?.actions) ? merged.cta.actions : FALLBACK_INLINE.cta.actions;
  return merged;
}

function Card({ title, children, className }) {
  return (
    <div className={`rounded-3xl p-5 sm:p-6 ${className || ""}`} style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}>
      {title ? <h3 className="text-lg font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{title}</h3> : null}
      <div className={title ? "mt-2 text-sm leading-relaxed" : "text-sm leading-relaxed"} style={{ color: ACOR.muted }}>{children}</div>
    </div>
  );
}

function Check() {
  return (
    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: ACOR.celesteSoft }}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={ACOR.celeste} strokeWidth="3"><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
}

/* ---------------- PAGE HERO ---------------- */
function PageHero({ base, title, subtitle }) {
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
          <span className="text-white/85">Nosotros</span>
        </div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--acor-display)" }}>{title || "Nosotros"}</h1>
        <p className="mt-3 max-w-xl text-base text-white/70 sm:text-lg">{subtitle || ""}</p>
      </motion.div>
    </section>
  );
}

export default function About() {
  const { slug } = useParams();
  const fed = getFederacionConfig(slug);
  const base = `/f/${fed?.slug || slug || "acorffi"}`;

  const [payload, setPayload] = useState(() => normalizeAboutPayload(null));

  const sharedUrl = useMemo(() => `/feds/shared/about/about.json`, []);
  const localUrl = useMemo(() => buildFedAssetUrl(slug, "about/about.json"), [slug]);

  useEffect(() => {
    let mounted = true;
    const ctrl = new AbortController();
    async function load() {
      try { const shared = await fetchJson(sharedUrl, ctrl.signal); if (!mounted) return; setPayload(normalizeAboutPayload(shared)); return; } catch (_) {}
      try { const local = await fetchJson(localUrl, ctrl.signal); if (!mounted) return; setPayload(normalizeAboutPayload(local)); return; } catch (_) {}
      if (!mounted) return;
      setPayload(normalizeAboutPayload(null));
    }
    load();
    return () => { mounted = false; ctrl.abort(); };
  }, [sharedUrl, localUrl]);

  const data = payload;

  const heroImg = useMemo(() => resolveImage(slug, data?.hero?.image) || "/feds/shared/about/image1.jpg", [data?.hero?.image, slug]);
  const strip = ["/feds/shared/about/image2.jpg", "/feds/shared/about/image3.jpg"];

  return (
    <>
      <PageHero base={base} title={data?.title} subtitle={data?.subtitle} />

      <section style={{ background: ACOR.bg }}>
        <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          {/* Intro */}
          <motion.div {...reveal} variants={stagger} className="grid items-center gap-8 lg:grid-cols-12">
            <motion.div variants={fadeUp} className="lg:col-span-7">
              <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold" style={{ background: ACOR.celesteSoft, color: ACOR.celeste }}>{data?.hero?.badge || "Institucional"}</span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{data?.hero?.headline || data?.title}</h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed" style={{ color: ACOR.muted }}>{data?.hero?.lead || data?.subtitle}</p>
              {data?.summary ? <p className="mt-3 max-w-2xl text-sm leading-relaxed" style={{ color: ACOR.muted }}>{data.summary}</p> : null}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={`${base}/modalidades`} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95" style={{ background: ACOR.celeste }}>Ver Modalidades</Link>
                <Link to={`${base}/reglamentos`} className="rounded-xl px-5 py-2.5 text-sm font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.surface }}>Ver Reglamentos</Link>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl" style={{ border: `1px solid ${ACOR.plata}` }}>
                <div className="aspect-[4/3] w-full" style={{ backgroundColor: ACOR.navy, backgroundImage: `url(${heroImg})`, backgroundSize: "cover", backgroundPosition: "center" }} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {strip.map((src) => (
                  <div key={src} className="overflow-hidden rounded-2xl" style={{ border: `1px solid ${ACOR.plata}` }}>
                    <div className="aspect-[16/10] w-full" style={{ backgroundColor: ACOR.navy, backgroundImage: `url(${src})`, backgroundSize: "cover", backgroundPosition: "center" }} />
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Misión / Visión / Valores */}
          <motion.div {...reveal} variants={stagger} className="mt-12 grid gap-5 lg:grid-cols-12">
            <div className="grid gap-5 lg:col-span-7">
              {(data?.blocks || []).map((b) => {
                const key = b?.id || b?.title;
                const hasList = Array.isArray(b?.list) && b.list.length > 0;
                return (
                  <motion.div key={key} variants={fadeUp}>
                    <Card title={b?.title}>
                      {b?.body ? <p className="whitespace-pre-line">{b.body}</p> : null}
                      {hasList ? (
                        <ul className="mt-1 space-y-2">
                          {b.list.map((it, idx) => (
                            <li key={idx} className="flex gap-3" style={{ color: ACOR.ink }}><Check /><span className="text-sm leading-relaxed">{it}</span></li>
                          ))}
                        </ul>
                      ) : null}
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Comisión + Contacto */}
            <div className="grid gap-5 lg:col-span-5">
              <motion.div variants={fadeUp}>
                <Card title={data?.board?.title || "Comisión Directiva"}>
                  {data?.board?.note ? <p className="mb-3 text-xs" style={{ color: ACOR.muted }}>{data.board.note}</p> : null}
                  <div className="overflow-hidden rounded-2xl" style={{ border: `1px solid ${ACOR.plata}` }}>
                    {(data?.board?.members || []).map((m, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 p-3" style={idx > 0 ? { borderTop: `1px solid ${ACOR.plata}` } : undefined}>
                        <div className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: ACOR.muted }}>{m?.role || "Rol"}</div>
                        <div className="text-sm font-semibold" style={{ color: ACOR.ink }}>{m?.name || "Nombre Apellido"}</div>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card title={data?.contact?.title || "Contacto"}>
                  <div className="space-y-3">
                    {data?.contact?.location?.value ? (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: ACOR.muted }}>{data?.contact?.location?.label || "Sede"}</div>
                        <div className="text-sm" style={{ color: ACOR.ink }}>{data.contact.location.value}</div>
                      </div>
                    ) : null}
                    <div className="grid gap-2">
                      {(data?.contact?.channels || []).map((c, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}` }}>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: ACOR.muted }}>{c?.label || "Canal"}</div>
                            <div className="truncate text-sm" style={{ color: ACOR.ink }}>{c?.value || "-"}</div>
                          </div>
                          {c?.href ? (
                            <a href={c.href} target="_blank" rel="noreferrer" className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition" style={{ background: ACOR.celesteSoft, color: ACOR.celeste }}>Abrir</a>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA final (banda oscura, como el Home) */}
      <section className="relative overflow-hidden" style={{ background: "#08182A" }}>
        <div className="absolute inset-0" style={{ background: "linear-gradient(120deg, #0E3A5A 0%, #08182A 70%)" }} />
        <div className="absolute inset-0 mix-blend-screen" style={{ background: "radial-gradient(50% 80% at 80% 20%, rgba(201,162,39,0.25), transparent 60%)" }} />
        <div className="relative mx-auto max-w-7xl px-5 py-14 md:py-20">
          <motion.div {...reveal} variants={fadeUp} className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl" style={{ fontFamily: "var(--acor-display)" }}>{data?.cta?.title || "¿Querés competir con nosotros?"}</h2>
              <p className="mt-3 max-w-2xl text-base text-white/75">{data?.cta?.body || ""}</p>
            </div>
            <div className="lg:col-span-4">
              <div className="flex flex-wrap gap-3 lg:justify-end">
                {(data?.cta?.actions || []).map((a, idx) => {
                  const to = a?.to ? `${base}/${String(a.to).replace(/^\/+/, "")}` : base;
                  const isPrimary = a?.variant === "primary";
                  return (
                    <Link key={idx} to={to} className="rounded-xl px-5 py-2.5 text-sm font-semibold transition" style={isPrimary ? { background: ACOR.rojo, color: "#FFFFFF", boxShadow: "0 12px 30px rgba(224,58,71,0.32)" } : { border: "1px solid rgba(255,255,255,0.25)", color: "#FFFFFF" }}>
                      {a?.label || "Abrir"}
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}