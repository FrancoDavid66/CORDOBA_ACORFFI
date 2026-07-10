// src/pages/fed/Galeria.jsx
// Galería de ACORFFI — reskin con identidad de marca (tema claro/oscuro).
// Mantiene la lógica: carga JSON (per-fed -> shared), filtros por álbum/etiqueta/búsqueda,
// query params (?album, ?tag, ?q, ?open) y lightbox con teclado (← → Esc).

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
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

function buildFedAssetUrl(slug, relPath) {
  if (!relPath) return "";
  const clean = String(relPath).replace(/^\/+/, "");
  return `/feds/${slug}/${clean}`;
}
function resolveAssetUrl(slug, raw) {
  if (!raw) return "";
  const s = String(raw).trim();
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  if (s.startsWith("/feds/")) return s;
  if (s.startsWith("/")) return s;
  if (s.startsWith("shared/")) return `/feds/${s.replace(/^\/+/, "")}`;
  return buildFedAssetUrl(slug, s);
}
function useQueryParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}
function safeStr(v) { return v == null ? "" : String(v); }
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function normalizeAlbums(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (Array.isArray(input.albums)) return input.albums;
  if (Array.isArray(input.items)) return [{ id: "galeria", title: "Galería", items: input.items }];
  return [];
}
function normalizeItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((it, idx) => {
      if (!it) return null;
      if (typeof it === "string") return { id: `img-${idx}`, src: it, alt: "" };
      const src = it.src || it.url || it.path;
      if (!src) return null;
      return {
        id: safeStr(it.id || `img-${idx}`),
        src: safeStr(src),
        alt: safeStr(it.alt || it.title || ""),
        title: safeStr(it.title || ""),
        tag: safeStr(it.tag || it.categoria || ""),
        date: safeStr(it.date || it.fecha || ""),
      };
    })
    .filter(Boolean);
}
function normalizeAlbum(album, idx) {
  if (!album) return null;
  const id = safeStr(album.id || `album-${idx}`);
  const title = safeStr(album.title || album.nombre || "Álbum");
  const date = safeStr(album.date || album.fecha || "");
  const cover = safeStr(album.cover || album.portada || "");
  const items = normalizeItems(album.items || album.fotos || album.images);
  return { id, title, date, cover, items };
}
function flattenAlbumItems(albums) {
  const out = [];
  for (const a of albums) for (const it of a.items) out.push({ ...it, albumId: a.id, albumTitle: a.title });
  return out;
}
function prefetchImage(src) {
  if (!src) return;
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

/* ---------------- PAGE HERO ---------------- */
function PageHero({ base }) {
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
      <div className="absolute inset-x-0 top-0 z-10 flex h-1 w-full overflow-hidden" aria-hidden="true">
        <span className="h-full flex-1" style={{ background: "#8C6B12" }} /><span className="h-full flex-1" style={{ background: "#E2B53C" }} /><span className="h-full flex-1" style={{ background: "#C9A227" }} />
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="relative z-10 mx-auto max-w-7xl px-5 pt-28 pb-14 md:pt-32 md:pb-20">
        <div className="flex items-center gap-2 text-xs text-white/55">
          <Link to={`${base}/home`} className="transition hover:text-white">Inicio</Link>
          <span>/</span>
          <span className="text-white/85">Galería</span>
        </div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl" style={{ fontFamily: "var(--acor-display)" }}>Galería</h1>
        <p className="mt-3 max-w-xl text-base text-white/70 sm:text-lg">Fotos y momentos de los torneos. Tocá una imagen para verla en grande.</p>
      </motion.div>
    </section>
  );
}

export default function Galeria() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const query = useQueryParams();

  const fedConfig = useMemo(() => { try { return getFederacionConfig(slug); } catch { return null; } }, [slug]);
  const base = `/f/${fedConfig?.slug || slug || "acorffi"}`;

  const configGaleria = fedConfig?.galeria || null;
  const preferInline = configGaleria?.source === "inline";

  const [remoteData, setRemoteData] = useState(null);
  const [remoteStatus, setRemoteStatus] = useState({ loading: false, error: "", from: "" });

  useEffect(() => {
    let cancelled = false;
    async function loadRemoteIfNeeded() {
      if (preferInline) return;
      setRemoteStatus({ loading: true, error: "", from: "" });
      try {
        const url = buildFedAssetUrl(slug, "galeria/galeria.json");
        const res = await fetch(url, { cache: "no-cache" });
        if (!res.ok) throw new Error(String(res.status));
        const json = await res.json();
        if (cancelled) return;
        setRemoteData(json);
        setRemoteStatus({ loading: false, error: "", from: "fed" });
        return;
      } catch (_) {}
      try {
        const res2 = await fetch("/feds/shared/galeria/galeria.json", { cache: "no-cache" });
        if (!res2.ok) throw new Error(String(res2.status));
        const json2 = await res2.json();
        if (cancelled) return;
        setRemoteData(json2);
        setRemoteStatus({ loading: false, error: "", from: "shared" });
        return;
      } catch (e) {
        if (cancelled) return;
        setRemoteData(null);
        setRemoteStatus({ loading: false, error: e?.message || "Error", from: "" });
      }
    }
    loadRemoteIfNeeded();
    return () => { cancelled = true; };
  }, [slug, preferInline]);

  const rawAlbums = useMemo(() => {
    if (preferInline) return normalizeAlbums(configGaleria);
    if (remoteData) return normalizeAlbums(remoteData);
    if (configGaleria && (Array.isArray(configGaleria.albums) || Array.isArray(configGaleria.items))) return normalizeAlbums(configGaleria);
    return [];
  }, [preferInline, configGaleria, remoteData]);

  const albums = useMemo(() => rawAlbums.map(normalizeAlbum).filter(Boolean), [rawAlbums]);
  const allItems = useMemo(() => flattenAlbumItems(albums), [albums]);

  const [activeAlbumId, setActiveAlbumId] = useState(() => query.get("album") || "all");
  const [tag, setTag] = useState(() => query.get("tag") || "all");
  const [q, setQ] = useState(() => query.get("q") || "");

  const openId = query.get("open") || "";
  const openIndex = useMemo(() => (openId ? allItems.findIndex((x) => safeStr(x.id) === safeStr(openId)) : -1), [openId, allItems]);
  const modalItem = openIndex >= 0 ? allItems[openIndex] : null;

  useEffect(() => {
    setActiveAlbumId(query.get("album") || "all");
    setTag(query.get("tag") || "all");
    setQ(query.get("q") || "");
  }, [query]);

  const availableTags = useMemo(() => {
    const set = new Set();
    for (const it of allItems) if (it.tag) set.add(it.tag);
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [allItems]);

  const displayAlbums = useMemo(() => (albums.length > 1 ? albums : []), [albums]);

  const filteredItems = useMemo(() => {
    const qq = safeStr(q).trim().toLowerCase();
    return allItems.filter((it) => {
      if (activeAlbumId !== "all" && it.albumId !== activeAlbumId) return false;
      if (tag !== "all" && safeStr(it.tag) !== safeStr(tag)) return false;
      if (!qq) return true;
      return (
        safeStr(it.title).toLowerCase().includes(qq) ||
        safeStr(it.alt).toLowerCase().includes(qq) ||
        safeStr(it.tag).toLowerCase().includes(qq) ||
        safeStr(it.albumTitle).toLowerCase().includes(qq)
      );
    });
  }, [allItems, activeAlbumId, tag, q]);

  const updateQuery = useCallback((patch) => {
    const params = new URLSearchParams(query);
    Object.entries(patch || {}).forEach(([k, v]) => {
      if (v == null || v === "" || v === "all") params.delete(k);
      else params.set(k, String(v));
    });
    if (patch?.album != null || patch?.tag != null || patch?.q != null) params.delete("open");
    navigate({ search: params.toString() ? `?${params.toString()}` : "" }, { replace: true });
  }, [navigate, query]);

  const openModalById = useCallback((id) => {
    const params = new URLSearchParams(query);
    params.set("open", String(id));
    navigate({ search: `?${params.toString()}` }, { replace: true });
  }, [navigate, query]);

  const closeModal = useCallback(() => {
    const params = new URLSearchParams(query);
    params.delete("open");
    navigate({ search: params.toString() ? `?${params.toString()}` : "" }, { replace: true });
  }, [navigate, query]);

  const gotoRelative = useCallback((delta) => {
    if (openIndex < 0) return;
    const next = clamp(openIndex + delta, 0, allItems.length - 1);
    const nextId = allItems[next]?.id;
    if (nextId) openModalById(nextId);
  }, [openIndex, allItems, openModalById]);

  useEffect(() => {
    if (openIndex < 0) return;
    prefetchImage(resolveAssetUrl(slug, allItems[openIndex - 1]?.src));
    prefetchImage(resolveAssetUrl(slug, allItems[openIndex + 1]?.src));
  }, [openIndex, allItems, slug]);

  useEffect(() => {
    if (!modalItem) return;
    function onKey(e) {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") gotoRelative(-1);
      if (e.key === "ArrowRight") gotoRelative(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalItem, closeModal, gotoRelative]);

  const lastFocusRef = useRef(null);
  useEffect(() => {
    if (modalItem) lastFocusRef.current = document.activeElement;
    else if (lastFocusRef.current?.focus) lastFocusRef.current.focus();
  }, [modalItem]);

  const emptyState = !remoteStatus.loading && filteredItems.length === 0;

  const pill = (active) => ({
    background: active ? ACOR.celesteSoft : ACOR.surface,
    color: active ? ACOR.celeste : ACOR.muted,
    border: `1px solid ${active ? "rgba(201,162,39,0.32)" : ACOR.plata}`,
  });

  return (
    <>
      <PageHero base={base} />

      <section style={{ background: ACOR.bg }}>
        <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          {/* Filtros */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              value={q}
              onChange={(e) => updateQuery({ q: e.target.value })}
              placeholder="Buscar (ej: podio, 2025, posing…)"
              aria-label="Buscar en galería"
              className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition bg-acor-bg2 text-acor-ink border border-acor-stroke placeholder:text-acor-muted focus:border-acor-celeste focus:ring-2 focus:ring-acor-celeste/30 sm:w-80"
            />
            {availableTags.length > 0 ? (
              <select
                value={tag}
                onChange={(e) => updateQuery({ tag: e.target.value })}
                aria-label="Filtrar por etiqueta"
                className="rounded-xl px-3 py-2.5 text-sm outline-none bg-acor-bg2 text-acor-ink border border-acor-stroke focus:border-acor-celeste"
              >
                <option value="all">Todas las etiquetas</option>
                {availableTags.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            ) : null}
          </div>

          {/* Chips de álbum (si hay más de uno) */}
          {displayAlbums.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => updateQuery({ album: "all" })} className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition" style={pill(activeAlbumId === "all")}>Todos</button>
              {displayAlbums.map((a) => (
                <button key={a.id} type="button" onClick={() => updateQuery({ album: a.id })} className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition" style={pill(activeAlbumId === a.id)} title={a.date ? `Fecha: ${a.date}` : undefined}>
                  {a.title}
                </button>
              ))}
            </div>
          ) : null}

          {remoteStatus.loading ? <p className="mt-4 text-xs" style={{ color: ACOR.muted }}>Cargando galería…</p> : null}

          {/* Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            {filteredItems.map((it, idx) => {
              const src = resolveAssetUrl(slug, it.src);
              const caption = it.title || it.alt || it.tag || it.albumTitle || "";
              return (
                <motion.button
                  key={`${it.albumId}:${it.id}:${idx}`}
                  type="button"
                  onClick={() => openModalById(it.id)}
                  className="group relative overflow-hidden rounded-2xl text-left transition focus:outline-none focus:ring-2 focus:ring-acor-celeste/40"
                  style={{ border: `1px solid ${ACOR.plata}`, background: ACOR.surface }}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.3, ease }}
                  aria-label={`Abrir imagen ${caption || "de la galería"}`}
                >
                  <div className="aspect-square w-full overflow-hidden">
                    <img src={src} alt={it.alt || it.title || "Imagen"} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  {caption ? (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3">
                      <div className="line-clamp-1 text-xs font-medium text-white/90">{caption}</div>
                    </div>
                  ) : null}
                </motion.button>
              );
            })}
          </div>

          {/* Empty state */}
          {emptyState ? (
            <div className="mt-6 rounded-2xl p-8 text-center" style={{ background: ACOR.surface, border: `1px solid ${ACOR.plata}` }}>
              <div className="text-sm font-bold" style={{ fontFamily: "var(--acor-display)", color: ACOR.ink }}>No hay resultados</div>
              <div className="mt-1 text-xs" style={{ color: ACOR.muted }}>Probá cambiar el álbum, la etiqueta o borrar la búsqueda.</div>
              <button type="button" onClick={() => updateQuery({ album: "all", tag: "all", q: "" })} className="mt-4 rounded-xl px-4 py-2 text-xs font-semibold transition" style={{ border: `1px solid ${ACOR.plata}`, color: ACOR.ink, background: ACOR.base }}>
                Limpiar filtros
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* Lightbox (siempre oscuro para ver mejor las fotos) */}
      <AnimatePresence>
        {modalItem ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}
            role="dialog"
            aria-modal="true"
            aria-label="Visor de imagen"
            style={{ backdropFilter: "blur(4px)" }}
          >
            <motion.div
              className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-black/70 shadow-2xl"
              initial={{ scale: 0.98, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.98, y: 12, opacity: 0 }}
              transition={{ duration: 0.25, ease }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white/90" style={{ fontFamily: "var(--acor-display)" }}>{modalItem.title || modalItem.alt || "Imagen"}</div>
                  <div className="mt-0.5 truncate text-xs text-white/55">
                    {modalItem.albumTitle ? `Álbum: ${modalItem.albumTitle}` : ""}{modalItem.tag ? ` • ${modalItem.tag}` : ""}{modalItem.date ? ` • ${modalItem.date}` : ""}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button type="button" onClick={() => gotoRelative(-1)} disabled={openIndex <= 0} aria-label="Anterior" className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 disabled:opacity-40">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                  <button type="button" onClick={() => gotoRelative(1)} disabled={openIndex >= allItems.length - 1} aria-label="Siguiente" className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 disabled:opacity-40">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                  <button type="button" onClick={closeModal} aria-label="Cerrar" className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/10 text-white/90 transition hover:bg-white/15">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg>
                  </button>
                </div>
              </div>
              <div className="bg-black">
                <img src={resolveAssetUrl(slug, modalItem.src)} alt={modalItem.alt || modalItem.title || "Imagen"} className="max-h-[75vh] w-full object-contain" decoding="async" />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}