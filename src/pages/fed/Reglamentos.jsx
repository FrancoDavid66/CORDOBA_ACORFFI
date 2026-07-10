// src/pages/fed/Reglamentos.jsx
// Reglamentos de ACORFFI — reskin con identidad de marca (tema claro/oscuro).
// Mantiene la lógica: carga JSON (shared -> slug), búsqueda + filtro por categoría,
// panel "Ver aquí" con info + preview PDF, query params (?q, ?cat, ?open, ?view).
// El deep-link ?open=<reglamentoId> llega desde Modalidades.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Loader from "../../components/fed/Loader.jsx";
import { getFederacionConfig } from "../../federaciones/configs/index.js";

const SHARED_SLUG = "shared";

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

function buildFedAssetUrl(slug, relPath) {
  if (!relPath) return "";
  const clean = String(relPath).replace(/^\/+/, "");
  return `/feds/${slug}/${clean}`;
}
function useQueryParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}
function safeStr(v) { return v == null ? "" : String(v); }
function cx(...xs) { return xs.filter(Boolean).join(" "); }

function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((t) => safeStr(t)).filter(Boolean);
  if (typeof tags === "string") return tags.split(",").map((t) => t.trim()).filter(Boolean);
  return [];
}
function normalizeDocs(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (Array.isArray(input.docs)) return input.docs;
  if (Array.isArray(input.items)) return input.items;
  return [];
}
function normalizeDoc(doc, idx) {
  if (!doc) return null;
  const id = safeStr(doc.id || `doc-${idx}`);
  const titulo = safeStr(doc.titulo || doc.title || "Documento");
  const descripcion = safeStr(doc.descripcion || doc.description || "");
  const categoria = safeStr(doc.categoria || doc.category || "General");
  const tags = normalizeTags(doc.tags);
  const file = safeStr(doc.file || doc.pdf || doc.url || "");
  const updated = safeStr(doc.updated || doc.actualizado || doc.fecha || "");
  const size = safeStr(doc.size || doc.peso || "");
  const obligatorio = Boolean(doc.obligatorio || doc.required);
  const infoHtml = safeStr(doc.infoHtml || doc.html || "");
  const infoText = safeStr(doc.infoText || doc.texto || "");
  const infoBullets = Array.isArray(doc.infoBullets || doc.bullets) ? (doc.infoBullets || doc.bullets).map((x) => safeStr(x)).filter(Boolean) : [];
  const sections = Array.isArray(doc.sections)
    ? doc.sections.map((s) => {
        if (!s) return null;
        const title = safeStr(s.title || s.titulo || "");
        const bullets = Array.isArray(s.bullets || s.items) ? (s.bullets || s.items).map((b) => safeStr(b)).filter(Boolean) : [];
        if (!title && bullets.length === 0) return null;
        return { title, bullets };
      }).filter(Boolean)
    : [];
  if (!file) return null;
  return { id, titulo, descripcion, categoria, tags, file, updated, size, obligatorio, infoHtml, infoText, infoBullets, sections };
}
async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function InfoSection({ title, bullets }) {
  if (!title && (!bullets || bullets.length === 0)) return null;
  return (
    <div className="space-y-2">
      {title ? <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{title}</div> : null}
      {bullets && bullets.length > 0 ? (
        <ul className="space-y-1.5">
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-2 text-sm leading-relaxed" style={{ color: ACOR.muted }}>
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: ACOR.celeste }} /><span>{b}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ---------------- PAGE HERO ---------------- */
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
          <span className="text-white/85">Reglamentos</span>
        </div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--acor-display)" }}>Reglamentos</h1>
        <p className="mt-3 max-w-xl text-base text-white/70 sm:text-lg">Manuales oficiales por modalidad. Descargalos o leelos acá mismo.</p>
      </motion.div>
    </section>
  );
}

export default function Reglamentos() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const query = useQueryParams();

  const fedConfig = useMemo(() => { try { return getFederacionConfig(slug); } catch { return null; } }, [slug]);
  const base = `/f/${fedConfig?.slug || slug || "acorffi"}`;

  const configReglamentos = fedConfig?.reglamentos || null;
  const preferInline = configReglamentos?.source === "inline";

  const [remoteData, setRemoteData] = useState(null);
  const [remoteMeta, setRemoteMeta] = useState({ sourceSlug: "", url: "" });
  const [remoteStatus, setRemoteStatus] = useState({ loading: false, error: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadRemoteIfNeeded() {
      if (preferInline) return;
      setRemoteStatus({ loading: true, error: "" });
      setRemoteMeta({ sourceSlug: "", url: "" });
      const sharedUrl = buildFedAssetUrl(SHARED_SLUG, "reglamentos/reglamentos.json");
      const slugUrl = buildFedAssetUrl(slug, "reglamentos/reglamentos.json");
      try {
        const json = await fetchJson(sharedUrl);
        if (cancelled) return;
        setRemoteData(json); setRemoteMeta({ sourceSlug: SHARED_SLUG, url: sharedUrl }); setRemoteStatus({ loading: false, error: "" });
        return;
      } catch {}
      try {
        const json = await fetchJson(slugUrl);
        if (cancelled) return;
        setRemoteData(json); setRemoteMeta({ sourceSlug: slug, url: slugUrl }); setRemoteStatus({ loading: false, error: "" });
      } catch (e2) {
        if (cancelled) return;
        setRemoteData(null); setRemoteMeta({ sourceSlug: "", url: "" }); setRemoteStatus({ loading: false, error: e2?.message || "Error" });
      }
    }
    loadRemoteIfNeeded();
    return () => { cancelled = true; };
  }, [slug, preferInline]);

  const rawDocs = useMemo(() => {
    if (preferInline) return normalizeDocs(configReglamentos);
    if (remoteData) return normalizeDocs(remoteData);
    if (configReglamentos && (Array.isArray(configReglamentos.docs) || Array.isArray(configReglamentos.items))) return normalizeDocs(configReglamentos);
    return [];
  }, [preferInline, configReglamentos, remoteData]);

  const docs = useMemo(() => rawDocs.map(normalizeDoc).filter(Boolean), [rawDocs]);

  const categories = useMemo(() => {
    const set = new Set();
    for (const d of docs) set.add(d.categoria || "General");
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [docs]);

  const [q, setQ] = useState(() => query.get("q") || "");
  const [cat, setCat] = useState(() => query.get("cat") || "all");
  useEffect(() => { setQ(query.get("q") || ""); setCat(query.get("cat") || "all"); }, [query]);

  const openId = query.get("open") || "";
  const viewId = query.get("view") || "";

  const updateQuery = useCallback((patch) => {
    const params = new URLSearchParams(query);
    Object.entries(patch || {}).forEach(([k, v]) => {
      if (v == null || v === "" || v === "all") params.delete(k);
      else params.set(k, String(v));
    });
    navigate({ search: params.toString() ? `?${params.toString()}` : "" }, { replace: true });
  }, [navigate, query]);

  const filteredDocs = useMemo(() => {
    const qq = safeStr(q).trim().toLowerCase();
    return docs.filter((d) => {
      if (cat !== "all" && safeStr(d.categoria) !== safeStr(cat)) return false;
      if (!qq) return true;
      return (
        safeStr(d.titulo).toLowerCase().includes(qq) ||
        safeStr(d.descripcion).toLowerCase().includes(qq) ||
        safeStr(d.categoria).toLowerCase().includes(qq) ||
        d.tags.some((t) => safeStr(t).toLowerCase().includes(qq))
      );
    });
  }, [docs, q, cat]);

  const itemRefs = useRef(new Map());
  useEffect(() => {
    const id = viewId || openId;
    if (!id) return;
    const node = itemRefs.current.get(id);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [openId, viewId]);

  const emptyState = !remoteStatus.loading && filteredDocs.length === 0;
  const pdfBaseSlug = remoteMeta.sourceSlug || slug;

  const chip = (active) => ({
    background: active ? ACOR.celesteSoft : ACOR.surface,
    color: active ? ACOR.celeste : ACOR.muted,
    border: `1px solid ${active ? "rgba(201,162,39,0.32)" : ACOR.plata}`,
  });

  return (
    <>
      <PageHero base={base} />

      <section style={{ background: ACOR.bg }}>
        <div className="mx-auto max-w-5xl px-5 py-12 md:py-16">
          {/* Buscador + categorías */}
          <div className="flex flex-col gap-4">
            <input
              value={q}
              onChange={(e) => updateQuery({ q: e.target.value })}
              placeholder="Buscar (ej: bikini, classic, penalizaciones…)"
              aria-label="Buscar en reglamentos"
              className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition bg-acor-bg2 text-acor-ink border border-acor-stroke placeholder:text-acor-muted focus:border-acor-celeste focus:ring-2 focus:ring-acor-celeste/30 sm:max-w-md"
            />
            {categories.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => updateQuery({ cat: "all" })} className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition" style={chip(cat === "all")}>Todas</button>
                {categories.map((c) => (
                  <button key={c} type="button" onClick={() => updateQuery({ cat: c })} className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition" style={chip(cat === c)}>{c}</button>
                ))}
              </div>
            ) : null}
          </div>

          {remoteStatus.loading ? <Loader slug={slug} messages={["Cargando reglamentos…", "Casi listo…"]} /> : null}

          {/* Lista */}
          <div className="mt-6 grid gap-4">
            {filteredDocs.map((d) => {
              const href = buildFedAssetUrl(pdfBaseSlug, d.file);
              const highlight = (openId && safeStr(openId) === safeStr(d.id)) || (viewId && safeStr(viewId) === safeStr(d.id));
              const isExpanded = viewId && safeStr(viewId) === safeStr(d.id);
              const hasInfo = Boolean(d.infoHtml || d.infoText || (d.infoBullets && d.infoBullets.length > 0) || (d.sections && d.sections.length > 0));

              return (
                <motion.div
                  key={d.id}
                  ref={(node) => { if (node) itemRefs.current.set(d.id, node); }}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.4, ease }}
                  className="overflow-hidden rounded-3xl"
                  style={{ background: ACOR.surface, border: `1px solid ${highlight ? ACOR.celeste : ACOR.plata}`, boxShadow: highlight ? "0 0 0 3px rgba(201,162,39,0.14)" : "none" }}
                >
                  <div className="p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-4">
                        {/* Ícono PDF */}
                        <div className="hidden h-12 w-12 shrink-0 place-items-center rounded-2xl sm:grid" style={{ background: ACOR.celesteSoft, border: `1px solid rgba(201,162,39,0.24)` }}>
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={ACOR.celeste} strokeWidth="1.8"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeLinejoin="round" /><path d="M14 2v6h6" strokeLinejoin="round" /></svg>
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {d.obligatorio ? <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ background: "rgba(47,166,106,0.14)", color: ACOR.verde, border: "1px solid rgba(47,166,106,0.32)" }}>Obligatorio</span> : null}
                            {d.categoria ? <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ background: ACOR.celesteSoft, color: ACOR.celeste }}>{d.categoria}</span> : null}
                          </div>
                          <h2 className="mt-2 text-lg font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{d.titulo}</h2>
                          {d.descripcion ? <p className="mt-1 text-sm leading-relaxed" style={{ color: ACOR.muted }}>{d.descripcion}</p> : null}
                          {(d.updated || d.size) ? (
                            <div className="mt-2 text-xs" style={{ color: ACOR.muted }}>
                              {d.updated ? <span>Actualizado: {d.updated}</span> : null}{d.updated && d.size ? <span> • </span> : null}{d.size ? <span>{d.size}</span> : null}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        <a href={href} target="_blank" rel="noreferrer" title="Abrir PDF" className="rounded-xl px-4 py-2 text-xs font-semibold text-white transition hover:brightness-95" style={{ background: ACOR.celeste }}>Ver PDF</a>
                        <a href={href} download title="Descargar" className="rounded-xl px-4 py-2 text-xs font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}>Descargar</a>
                        <button type="button" onClick={() => updateQuery({ view: isExpanded ? "" : d.id, open: d.id })} title="Ver en la página" className="rounded-xl px-4 py-2 text-xs font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}>
                          {isExpanded ? "Cerrar" : "Ver aquí"}
                        </button>
                      </div>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease }}
                        className="overflow-hidden"
                        style={{ borderTop: `1px solid ${ACOR.plata}` }}
                      >
                        <div className="grid gap-4 p-5 md:grid-cols-2">
                          {/* Info */}
                          <div className="rounded-2xl p-4" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}` }}>
                            <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Información</div>
                            {hasInfo ? (
                              <div className="mt-3 space-y-4">
                                {Array.isArray(d.sections) && d.sections.length > 0 ? d.sections.map((s, i) => <InfoSection key={i} title={s.title} bullets={s.bullets} />) : null}
                                {d.infoText ? <p className="whitespace-pre-wrap text-sm leading-relaxed" style={{ color: ACOR.muted }}>{d.infoText}</p> : null}
                                {d.infoBullets && d.infoBullets.length > 0 ? <InfoSection bullets={d.infoBullets} /> : null}
                                {d.infoHtml ? <div className="text-sm leading-relaxed" style={{ color: ACOR.ink }} dangerouslySetInnerHTML={{ __html: d.infoHtml }} /> : null}
                              </div>
                            ) : (
                              <p className="mt-2 text-sm" style={{ color: ACOR.muted }}>Abrí el PDF para ver el contenido completo del manual.</p>
                            )}
                          </div>

                          {/* PDF preview */}
                          <div className="rounded-2xl p-4" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}` }}>
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Vista previa</div>
                              <a href={href} target="_blank" rel="noreferrer" className="text-xs font-semibold underline" style={{ color: ACOR.celeste }}>Abrir en pestaña</a>
                            </div>
                            <div className="mt-3 overflow-hidden rounded-xl border bg-black" style={{ borderColor: ACOR.plata }}>
                              <iframe title={`PDF ${d.titulo}`} src={href} className="h-[440px] w-full" loading="lazy" />
                            </div>
                            <p className="mt-2 text-xs" style={{ color: ACOR.muted }}>Si en el celular no se ve embebido, usá “Abrir en pestaña”.</p>
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {emptyState ? (
            <div className="mt-6 rounded-2xl p-8 text-center" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}>
              <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>No hay resultados</div>
              <div className="mt-1 text-xs" style={{ color: ACOR.muted }}>Probá cambiar la categoría o borrar la búsqueda.</div>
              <button type="button" onClick={() => updateQuery({ q: "", cat: "all" })} className="mt-4 rounded-xl px-4 py-2 text-xs font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}>Limpiar filtros</button>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}