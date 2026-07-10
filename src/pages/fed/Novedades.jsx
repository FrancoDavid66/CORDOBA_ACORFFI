// src/pages/fed/Novedades.jsx
// Novedades de ACORFFI — reskin con identidad de marca (tema claro/oscuro).
// La lógica de carga se mantiene: shared json -> local json -> cfg.novedades -> vacío.
// Query param ?open=<id> selecciona la novedad mostrada en el detalle.

import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import { getFederacionConfig } from "../../federaciones/configs/index.js";

const ACOR = {
  celeste: "#C9A227",
  celesteSoft: "rgba(201,162,39,0.12)",
  navy: "#0E3A5A",
  rojo: "#E03A47",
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
const reveal = { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.2 } };

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

function buildFedAssetUrl(slug, relPath) {
  if (!relPath) return "";
  const clean = String(relPath).replace(/^\/+/, "");
  return `/feds/${slug}/${clean}`;
}

function resolveAssetUrl(slug, rawPath) {
  if (!rawPath) return "";
  const s = String(rawPath).trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/feds/")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("shared/")) return `/feds/${s.replace(/^\/+/, "")}`;
  return buildFedAssetUrl(slug, s);
}

async function fetchJson(url, signal) {
  const res = await fetch(url, { signal, cache: "no-cache", headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} @ ${url}`);
  return await res.json();
}

function normalizeItems(input) {
  const arr = Array.isArray(input?.items) ? input.items : Array.isArray(input) ? input : [];
  return arr
    .map((n, idx) => {
      if (!n || typeof n !== "object") return null;
      const id = String(n.id || `nov-${idx}`);
      return {
        id,
        fecha: String(n.fecha || ""),
        titulo: String(n.titulo || "Novedad"),
        resumen: String(n.resumen || ""),
        cuerpo: String(n.cuerpo || ""),
        cover: n.cover || "",
        galeria: Array.isArray(n.galeria) ? n.galeria : [],
        tags: Array.isArray(n.tags) ? n.tags : [],
      };
    })
    .filter(Boolean);
}

function pickSelected(items, openId) {
  if (!items.length) return null;
  if (openId) return items.find((n) => n.id === openId) || items[0];
  return items[0];
}

function fmtFecha(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(s || "");
}

const FALLBACK_INLINE = { title: "Novedades", subtitle: "Noticias, comunicados y actualizaciones.", items: [] };

/* ---------------- PAGE HERO (banda superior reutilizable) ---------------- */
function PageHero({ base, title, subtitle, status }) {
  return (
    <section className="relative overflow-hidden" style={{ background: "#08182A" }}>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #0A2236 0%, #0E3A5A 60%, #08182A 100%)" }} />
      <div className="absolute inset-0 mix-blend-screen" style={{ background: "radial-gradient(60% 80% at 22% 8%, rgba(201,162,39,0.30), transparent 60%)" }} />

      <svg className="absolute right-[5%] top-1/2 hidden -translate-y-1/2 sm:block" width="300" height="300" viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ opacity: 0.05 }}>
        <path d="M4 30V14h3v-3h3V8h3V5h3v3h3v3h3v3h3v16Z" stroke="#FFFFFF" strokeWidth="0.6" strokeLinejoin="round" fill="none" />
      </svg>

      <svg className="absolute inset-x-0 bottom-0 h-20 w-full" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,120 L260,80 L520,120 L780,70 L1040,120 L1300,80 L1440,110 L1440,200 L0,200 Z" fill="#0E3A5A" opacity="0.75" />
        <path d="M0,160 L300,130 L600,165 L900,125 L1200,165 L1440,135 L1440,200 L0,200 Z" fill="#081C30" />
      </svg>

      {/* Franja bandera cordobesa arriba */}
      <div className="absolute inset-x-0 top-0 z-10 flex h-1 w-full overflow-hidden" aria-hidden="true">
        <span className="h-full flex-1" style={{ background: "#8C6B12" }} /><span className="h-full flex-1" style={{ background: "#E2B53C" }} /><span className="h-full flex-1" style={{ background: "#C9A227" }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="relative z-10 mx-auto max-w-7xl px-5 pt-28 pb-14 md:pt-32 md:pb-20">
        <div className="flex items-center gap-2 text-xs text-white/55">
          <Link to={`${base}/home`} className="transition hover:text-white">Inicio</Link>
          <span>/</span>
          <span className="text-white/85">Novedades</span>
        </div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--acor-display)" }}>{title}</h1>
        <p className="mt-3 max-w-xl text-base text-white/70 sm:text-lg">{subtitle}</p>
        {status === "loading" ? <p className="mt-3 text-xs text-white/45">Cargando novedades…</p> : null}
        {status === "error" ? <p className="mt-3 text-xs text-white/45">Todavía no hay novedades cargadas.</p> : null}
      </motion.div>
    </section>
  );
}

export default function Novedades() {
  const { slug } = useParams();
  const cfg = useMemo(() => getFederacionConfig(slug), [slug]);
  const base = `/f/${cfg.slug}`;

  const q = useQuery();
  const openId = q.get("open");

  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [payload, setPayload] = useState(() => FALLBACK_INLINE);

  const sharedUrl = useMemo(() => `/feds/shared/novedades/novedades.json`, []);
  const localUrl = useMemo(() => buildFedAssetUrl(slug, "novedades/novedades.json"), [slug]);

  useEffect(() => {
    let mounted = true;
    const ctrl = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const shared = await fetchJson(sharedUrl, ctrl.signal);
        if (!mounted) return;
        setPayload(shared && typeof shared === "object" ? shared : FALLBACK_INLINE);
        setStatus("ready");
        return;
      } catch (_) {}
      try {
        const local = await fetchJson(localUrl, ctrl.signal);
        if (!mounted) return;
        setPayload(local && typeof local === "object" ? local : FALLBACK_INLINE);
        setStatus("ready");
        return;
      } catch (_) {}
      if (!mounted) return;
      const cfgItems = Array.isArray(cfg?.novedades) ? cfg.novedades : [];
      if (cfgItems.length) {
        setPayload({ title: "Novedades", subtitle: "Noticias, comunicados y actualizaciones.", items: cfgItems });
        setStatus("ready");
        return;
      }
      setPayload(FALLBACK_INLINE);
      setStatus("error");
    }

    load();
    return () => { mounted = false; ctrl.abort(); };
  }, [sharedUrl, localUrl, cfg?.novedades, slug]);

  const items = useMemo(() => normalizeItems(payload), [payload]);
  const selected = useMemo(() => pickSelected(items, openId), [items, openId]);

  const title = String(payload?.title || "Novedades");
  const subtitle = String(payload?.subtitle || "Noticias, comunicados y actualizaciones.");

  return (
    <>
      <PageHero base={base} title={title} subtitle={subtitle} status={status} />

      <section style={{ background: ACOR.bg }}>
        <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LISTA */}
            <aside className="lg:col-span-4">
              <div className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: ACOR.muted }}>Últimas novedades</div>

              {items.length === 0 ? (
                <div className="mt-4 rounded-2xl p-5 text-sm" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}`, color: ACOR.muted }}>
                  Todavía no hay novedades cargadas.
                </div>
              ) : (
                <motion.ul {...reveal} variants={stagger} className="mt-4 space-y-3">
                  {items.map((n) => {
                    const active = selected?.id === n.id;
                    const coverUrl = resolveAssetUrl(cfg.slug, n.cover);
                    return (
                      <motion.li key={n.id} variants={fadeUp}>
                        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2, ease }}>
                          <Link
                            to={`${base}/novedades?open=${encodeURIComponent(n.id)}`}
                            className="block rounded-2xl p-3 transition"
                            style={{
                              background: active ? ACOR.celesteSoft : ACOR.surface,
                              border: `1px solid ${active ? ACOR.celeste : ACOR.plata}`,
                            }}
                          >
                            <div className="flex gap-3">
                              <div className="w-28 shrink-0">
                                <div className="aspect-[16/10] overflow-hidden rounded-xl" style={{ border: `1px solid ${ACOR.plata}`, background: ACOR.base }}>
                                  {coverUrl ? (
                                    <img src={coverUrl} alt={n.titulo} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-[11px]" style={{ color: ACOR.muted }}>Sin imagen</div>
                                  )}
                                </div>
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-medium uppercase tracking-[0.12em]" style={{ color: ACOR.muted }}>{fmtFecha(n.fecha)}</div>
                                <div className="mt-1 truncate text-sm font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{n.titulo}</div>
                                <div className="mt-1 line-clamp-2 text-xs leading-relaxed" style={{ color: ACOR.muted }}>{n.resumen}</div>
                              </div>
                            </div>
                          </Link>
                        </motion.div>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              )}
            </aside>

            {/* DETALLE */}
            <main className="lg:col-span-8">
              <motion.div
                key={selected?.id || "empty"}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease }}
                className="rounded-[28px] p-6 md:p-9"
                style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}
              >
                {!selected ? (
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Sin novedades</h2>
                    <p className="mt-2 text-sm" style={{ color: ACOR.muted }}>Cuando cargues noticias, van a aparecer acá.</p>
                  </div>
                ) : (
                  <NovedadDetalle slug={cfg.slug} novedad={selected} />
                )}
              </motion.div>
            </main>
          </div>
        </div>
      </section>
    </>
  );
}

function NovedadDetalle({ slug, novedad }) {
  const coverUrl = resolveAssetUrl(slug, novedad.cover);
  const gallery = Array.isArray(novedad.galeria) ? novedad.galeria : [];
  const hasGallery = gallery.length > 0;

  return (
    <article>
      <div className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: ACOR.celeste }}>{fmtFecha(novedad.fecha)}</div>
      <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{novedad.titulo}</h2>
      {novedad.resumen ? <p className="mt-3 text-[15px] leading-relaxed" style={{ color: ACOR.muted }}>{novedad.resumen}</p> : null}

      {coverUrl ? (
        <div className="mt-6 overflow-hidden rounded-2xl" style={{ border: `1px solid ${ACOR.plata}` }}>
          <div className="aspect-[16/9]">
            <img src={coverUrl} alt={novedad.titulo} className="h-full w-full object-cover" loading="lazy" decoding="async" />
          </div>
        </div>
      ) : null}

      {novedad.cuerpo ? (
        <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed md:text-base" style={{ color: ACOR.ink }}>{novedad.cuerpo}</p>
      ) : null}

      {hasGallery ? (
        <section className="mt-8">
          <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: ACOR.muted }}>Galería</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((rel, idx) => {
              const url = resolveAssetUrl(slug, rel);
              return (
                <a key={`${rel}-${idx}`} href={url} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-2xl" style={{ border: `1px solid ${ACOR.plata}` }} title="Abrir imagen">
                  <div className="aspect-[4/3]">
                    <img src={url} alt={`Galería ${idx + 1}`} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      ) : null}
    </article>
  );
}