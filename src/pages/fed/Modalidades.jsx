// src/pages/fed/Modalidades.jsx
// Modalidades de ACORFFI — reskin con identidad de marca (tema claro/oscuro).
// Mantiene la lógica: carga JSON (shared -> slug), búsqueda + filtro por categoría,
// detalle expandible, query params (?q, ?cat, ?open, ?view) y "Ir a Reglamentos".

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

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-cache" });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  try { return JSON.parse(text); } catch { throw new Error("no-JSON"); }
}

function normalizeModalidades(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (Array.isArray(input.items)) return input.items;
  return [];
}
function normalizeModalidadItem(item, idx) {
  if (!item) return null;
  const id = safeStr(item.id || `mod-${idx}`);
  const titulo = safeStr(item.titulo || item.title || "Modalidad");
  const categoria = safeStr(item.categoria || item.category || "General");
  const intro = safeStr(item.intro || item.descripcion || item.description || "");
  const detalle = safeStr(item.detalle || item.detalleText || item.longText || "");
  const detalleHtml = safeStr(item.detalleHtml || item.html || "");
  const detalleBullets = Array.isArray(item.detalleBullets) ? item.detalleBullets.map(safeStr).filter(Boolean) : [];
  const idealPara = Array.isArray(item.idealPara) ? item.idealPara.map(safeStr).filter(Boolean) : [];
  const seEvalua = Array.isArray(item.seEvalua) ? item.seEvalua.map(safeStr).filter(Boolean) : [];
  const rondas = Array.isArray(item.rondas) ? item.rondas.map(safeStr).filter(Boolean) : [];
  const vestimenta = Array.isArray(item.vestimenta) ? item.vestimenta.map(safeStr).filter(Boolean) : [];
  const tips = Array.isArray(item.tips) ? item.tips.map(safeStr).filter(Boolean) : [];
  const reglamentoId = safeStr(item.reglamentoId || item.matchReglamentoId || "");
  return { id, titulo, categoria, intro, detalle, detalleHtml, detalleBullets, idealPara, seEvalua, rondas, vestimenta, tips, reglamentoId };
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags.map(safeStr).filter(Boolean);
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
  const size = safeStr(doc.size || doc.peso || "");
  if (!file) return null;
  return { id, titulo, descripcion, categoria, tags, file, size };
}
function DownloadIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" /></svg>;
}
function DocIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" /></svg>;
}

function Section({ title, items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{title}</div>
      <ul className="space-y-1.5">
        {items.map((x, i) => (
          <li key={i} className="flex gap-2 text-sm leading-relaxed" style={{ color: ACOR.muted }}>
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: ACOR.celeste }} />
            <span>{x}</span>
          </li>
        ))}
      </ul>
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
          <span className="text-white/85">Modalidades y Reglamentos</span>
        </div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--acor-display)" }}>Modalidades y Reglamentos</h1>
        <p className="mt-3 max-w-xl text-base text-white/70 sm:text-lg">Buscá tu categoría y descargá su reglamento al instante. Los documentos generales están más abajo.</p>
      </motion.div>
    </section>
  );
}

export default function Modalidades() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const query = useQueryParams();

  const fedConfig = useMemo(() => { try { return getFederacionConfig(slug); } catch { return null; } }, [slug]);
  const base = `/f/${fedConfig?.slug || slug || "acorffi"}`;

  const [modalidadesData, setModalidadesData] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: "", src: "" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setStatus({ loading: true, error: "", src: "" });
      const sharedUrl = buildFedAssetUrl(SHARED_SLUG, "modalidades/modalidades.json");
      const slugUrl = buildFedAssetUrl(slug, "modalidades/modalidades.json");
      try {
        let json = null, src = "";
        try { json = await fetchJson(sharedUrl); src = sharedUrl; }
        catch { json = await fetchJson(slugUrl); src = slugUrl; }
        if (cancelled) return;
        setModalidadesData(json);
        setStatus({ loading: false, error: "", src });
      } catch (e) {
        if (cancelled) return;
        setModalidadesData(null);
        setStatus({ loading: false, error: e?.message || "Error", src: "" });
      }
    }
    load();
    return () => { cancelled = true; };
  }, [slug]);

  const modalidadesItems = useMemo(() => normalizeModalidades(modalidadesData).map(normalizeModalidadItem).filter(Boolean), [modalidadesData]);

  // --- Reglamentos (descarga directa desde cada modalidad) ---
  const configReglamentos = fedConfig?.reglamentos || null;
  const preferInlineReg = configReglamentos?.source === "inline";
  const [regData, setRegData] = useState(null);
  const [regMeta, setRegMeta] = useState({ sourceSlug: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadReg() {
      if (preferInlineReg) { setRegData(null); setRegMeta({ sourceSlug: slug }); return; }
      const sharedUrl = buildFedAssetUrl(SHARED_SLUG, "reglamentos/reglamentos.json");
      const slugUrl = buildFedAssetUrl(slug, "reglamentos/reglamentos.json");
      try { const json = await fetchJson(sharedUrl); if (!cancelled) { setRegData(json); setRegMeta({ sourceSlug: SHARED_SLUG }); } return; } catch {}
      try { const json = await fetchJson(slugUrl); if (!cancelled) { setRegData(json); setRegMeta({ sourceSlug: slug }); } }
      catch { if (!cancelled) { setRegData(null); setRegMeta({ sourceSlug: "" }); } }
    }
    loadReg();
    return () => { cancelled = true; };
  }, [slug, preferInlineReg]);

  const reglamentos = useMemo(() => {
    let raw = [];
    if (preferInlineReg) raw = normalizeDocs(configReglamentos);
    else if (regData) raw = normalizeDocs(regData);
    else if (configReglamentos && (Array.isArray(configReglamentos.docs) || Array.isArray(configReglamentos.items))) raw = normalizeDocs(configReglamentos);
    return raw.map(normalizeDoc).filter(Boolean);
  }, [preferInlineReg, configReglamentos, regData]);

  const pdfBaseSlug = regMeta.sourceSlug || slug;
  const pdfHref = useCallback((doc) => buildFedAssetUrl(pdfBaseSlug, doc.file), [pdfBaseSlug]);

  const docsById = useMemo(() => {
    const map = new Map();
    for (const d of reglamentos) map.set(safeStr(d.id), d);
    return map;
  }, [reglamentos]);

  const reglamentoFor = useCallback((m) => {
    if (!m) return null;
    if (m.reglamentoId && docsById.has(safeStr(m.reglamentoId))) return docsById.get(safeStr(m.reglamentoId));
    const mt = safeStr(m.titulo).toLowerCase();
    const mc = safeStr(m.categoria).toLowerCase();
    return reglamentos.find((d) => {
      const dt = safeStr(d.titulo).toLowerCase();
      const dc = safeStr(d.categoria).toLowerCase();
      const tags = (d.tags || []).map((t) => safeStr(t).toLowerCase());
      return (mt && (dt.includes(mt) || tags.includes(mt))) || (mc && mc !== "general" && (dc === mc || tags.includes(mc)));
    }) || null;
  }, [docsById, reglamentos]);

  const linkedDocIds = useMemo(() => {
    const set = new Set();
    for (const m of modalidadesItems) { const d = reglamentoFor(m); if (d) set.add(safeStr(d.id)); }
    return set;
  }, [modalidadesItems, reglamentoFor]);

  const generalDocs = useMemo(() => reglamentos.filter((d) => !linkedDocIds.has(safeStr(d.id))), [reglamentos, linkedDocIds]);

  const categories = useMemo(() => {
    const set = new Set();
    for (const m of modalidadesItems) set.add(m.categoria || "General");
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [modalidadesItems]);

  const q = query.get("q") || "";
  const cat = query.get("cat") || "all";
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

  const filteredItems = useMemo(() => {
    const qq = safeStr(q).trim().toLowerCase();
    return modalidadesItems.filter((m) => {
      if (cat !== "all" && safeStr(m.categoria) !== safeStr(cat)) return false;
      if (!qq) return true;
      return (
        safeStr(m.titulo).toLowerCase().includes(qq) ||
        safeStr(m.intro).toLowerCase().includes(qq) ||
        safeStr(m.detalle).toLowerCase().includes(qq) ||
        safeStr(m.categoria).toLowerCase().includes(qq)
      );
    });
  }, [modalidadesItems, q, cat]);

  const itemRefs = useRef(new Map());
  useEffect(() => {
    const id = viewId || openId;
    if (!id) return;
    const node = itemRefs.current.get(id);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [openId, viewId]);

  const goToReglamentos = useCallback((m) => {
    const rbase = `/f/${slug}/reglamentos`;
    if (m.reglamentoId) navigate(`${rbase}?open=${encodeURIComponent(m.reglamentoId)}`);
    else navigate(rbase);
  }, [navigate, slug]);

  const emptyState = !status.loading && filteredItems.length === 0;

  const chip = (active) => ({
    background: active ? ACOR.celesteSoft : ACOR.surface,
    color: active ? ACOR.celeste : ACOR.muted,
    border: `1px solid ${active ? "rgba(201,162,39,0.32)" : ACOR.plata}`,
  });

  return (
    <>
      <PageHero base={base} />

      <section style={{ background: ACOR.bg }}>
        <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          {/* Buscador */}
          <div className="flex flex-col gap-4">
            <input
              value={q}
              onChange={(e) => updateQuery({ q: e.target.value })}
              placeholder="Buscar (ej: bikini, physique, wellness…)"
              aria-label="Buscar modalidades"
              className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition bg-acor-bg2 text-acor-ink border border-acor-stroke placeholder:text-acor-muted focus:border-acor-celeste focus:ring-2 focus:ring-acor-celeste/30 sm:max-w-md"
            />

            {/* Chips de categoría */}
            {categories.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => updateQuery({ cat: "all" })} className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition" style={chip(cat === "all")}>Todas</button>
                {categories.map((c) => (
                  <button key={c} type="button" onClick={() => updateQuery({ cat: c })} className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition" style={chip(cat === c)}>{c}</button>
                ))}
              </div>
            ) : null}
          </div>

          {status.loading ? <Loader slug={slug} messages={["Cargando modalidades…", "Casi listo…"]} /> : null}

          {/* Grid */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((m) => {
              const highlight = (openId && safeStr(openId) === safeStr(m.id)) || (viewId && safeStr(viewId) === safeStr(m.id));
              const doc = reglamentoFor(m);
              const isExpanded = viewId && safeStr(viewId) === safeStr(m.id);
              const hasDetalle = Boolean(m.detalle || m.detalleHtml || (m.detalleBullets && m.detalleBullets.length > 0));

              return (
                <motion.div
                  key={m.id}
                  ref={(node) => { if (node) itemRefs.current.set(m.id, node); }}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.4, ease }}
                  className={cx("flex flex-col rounded-3xl", isExpanded ? "lg:col-span-2" : "")}
                  style={{ background: ACOR.surface, border: `1px solid ${highlight ? ACOR.celeste : ACOR.plata}`, boxShadow: highlight ? "0 0 0 3px rgba(201,162,39,0.14)" : "none" }}
                >
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {m.categoria ? (
                        <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ background: ACOR.celesteSoft, color: ACOR.celeste }}>{m.categoria}</span>
                      ) : null}
                    </div>
                    <h2 className="mt-2 text-xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{m.titulo}</h2>
                    {m.intro ? <p className="mt-2 flex-1 text-sm leading-relaxed" style={{ color: ACOR.muted }}>{m.intro}</p> : <div className="flex-1" />}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuery({ view: isExpanded ? "" : m.id, open: m.id })}
                        className="rounded-xl px-4 py-2 text-xs font-semibold transition"
                        style={isExpanded
                          ? { border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }
                          : { background: ACOR.celeste, color: "#FFFFFF" }}
                      >
                        {isExpanded ? "Cerrar" : "Ver detalles"}
                      </button>
                      {doc ? (
                        <a
                          href={pdfHref(doc)}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Descargar ${doc.titulo}`}
                          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition hover:brightness-95"
                          style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}
                        >
                          <DownloadIcon /> Reglamento
                        </a>
                      ) : null}
                    </div>
                  </div>

                  {/* Detalle expandible */}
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
                        <div className="space-y-4 p-5">
                          <div className="rounded-2xl p-4" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}` }}>
                            <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Descripción detallada</div>
                            {hasDetalle ? (
                              <div className="mt-2 space-y-3 text-sm leading-relaxed" style={{ color: ACOR.muted }}>
                                {m.detalle ? <p className="whitespace-pre-wrap">{m.detalle}</p> : null}
                                {m.detalleBullets && m.detalleBullets.length > 0 ? (
                                  <ul className="space-y-1.5">
                                    {m.detalleBullets.map((b, i) => (
                                      <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: ACOR.celeste }} /><span>{b}</span></li>
                                    ))}
                                  </ul>
                                ) : null}
                                {m.detalleHtml ? <div style={{ color: ACOR.ink }} dangerouslySetInnerHTML={{ __html: m.detalleHtml }} /> : null}
                              </div>
                            ) : (
                              <div className="mt-2 text-sm" style={{ color: ACOR.muted }}>Sin descripción extendida.</div>
                            )}
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-4 rounded-2xl p-4" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}` }}>
                              <Section title="Ideal para" items={m.idealPara} />
                              <Section title="Qué se evalúa" items={m.seEvalua} />
                            </div>
                            <div className="space-y-4 rounded-2xl p-4" style={{ background: ACOR.base, border: `1px solid ${ACOR.plata}` }}>
                              <Section title="Rondas" items={m.rondas} />
                              <Section title="Vestimenta" items={m.vestimenta} />
                              <Section title="Tips" items={m.tips} />
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between" style={{ background: ACOR.celesteSoft, border: `1px solid rgba(201,162,39,0.24)` }}>
                            <div>
                              <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Reglamento de la modalidad</div>
                              <p className="mt-0.5 text-sm" style={{ color: ACOR.muted }}>{doc ? "Descargá el documento oficial de esta categoría." : "Mirá los documentos generales más abajo."}</p>
                            </div>
                            {doc ? (
                              <a href={pdfHref(doc)} download target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95" style={{ background: ACOR.celeste }}>
                                <DownloadIcon /> Descargar PDF{doc.size ? ` · ${doc.size}` : ""}
                              </a>
                            ) : null}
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
              <button type="button" onClick={() => updateQuery({ q: "", cat: "all" })} className="mt-4 rounded-xl px-4 py-2 text-xs font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}>
                Limpiar filtros
              </button>
            </div>
          ) : null}

          {generalDocs.length > 0 ? (
            <div className="mt-14">
              <h2 className="text-2xl font-bold tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>Documentos generales</h2>
              <p className="mt-1 text-sm" style={{ color: ACOR.muted }}>Reglamentos y anexos que aplican a todas las categorías.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {generalDocs.map((d) => (
                  <div key={d.id} className="flex flex-col rounded-3xl p-5" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}>
                    <div className="flex items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" style={{ background: ACOR.celesteSoft, border: `1px solid rgba(201,162,39,0.24)`, color: ACOR.celeste }}><DocIcon /></span>
                      <div className="min-w-0">
                        {d.categoria ? <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: ACOR.celesteSoft, color: ACOR.celeste }}>{d.categoria}</span> : null}
                        <h3 className="mt-1 text-base font-bold leading-snug tracking-tight" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>{d.titulo}</h3>
                      </div>
                    </div>
                    {d.descripcion ? <p className="mt-3 flex-1 text-sm leading-relaxed" style={{ color: ACOR.muted }}>{d.descripcion}</p> : <div className="flex-1" />}
                    <a href={pdfHref(d)} download target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95" style={{ background: ACOR.celeste }}>
                      <DownloadIcon /> Descargar PDF{d.size ? ` · ${d.size}` : ""}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}