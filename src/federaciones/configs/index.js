// src/federaciones/configs/index.js
// Config base por federación (por ahora hardcodeado).
// Assets por federación: /public/feds/<slug>/...
//
// ✅ Novedades: imágenes simples desde /public/feds/<slug>/news/...
// ✅ Galería: soporte recomendado vía JSON en /public/feds/<slug>/galeria/galeria.json
// ✅ Reglamentos: soporte recomendado vía JSON en /public/feds/<slug>/reglamentos/reglamentos.json
//
// Nota: para mantener edición simple, la recomendación es:
// - subir assets en /public/feds/<slug>/...
// - editar un JSON por sección (galería, reglamentos, etc.)

const DEMO = {
  slug: "demo",
  nombre: "FAMF Demo",
  template: "classic",
  motionPreset: "calm",

  theme: {
    mode: "dark",
    primary: "#ffffff",
    surface: "rgba(255,255,255,0.06)",
    border: "rgba(255,255,255,0.10)",
    text: "#ffffff",
    muted: "rgba(255,255,255,0.70)",
  },

  contact: {
    whatsapp: "",
    email: "",
    instagram: "",
    web: "",
  },

  // ✅ Novedades (demo)
  // Para imágenes: colocarlas en:
  // public/feds/demo/news/nov-1.jpg
  // y referenciar con: "news/nov-1.jpg" (path relativo a /feds/<slug>/)
  novedades: [
    {
      id: "nov-1",
      fecha: "2026-02-20",
      titulo: "Se habilitaron las inscripciones para el Torneo Provincial",
      resumen: "Ya podés inscribirte desde el calendario. Cupos limitados.",
      cover: "news/nov-1.jpg",
      cuerpo:
        "Desde hoy quedan habilitadas las inscripciones. Recordá revisar el reglamento y confirmar tu categoría. Ante dudas, escribinos por WhatsApp.",
      galeria: ["news/nov-1-1.jpg", "news/nov-1-2.jpg"],
    },
    {
      id: "nov-2",
      fecha: "2026-02-10",
      titulo: "Actualización de reglamentos 2026",
      resumen: "Se publicó la versión actualizada de reglamentos y anexos.",
      cover: "news/nov-2.jpg",
      cuerpo:
        "Publicamos una nueva versión con aclaraciones de categorías, equipamiento y penalizaciones. Recomendamos descargar la versión vigente antes de competir.",
      galeria: [],
    },
    {
      id: "nov-3",
      fecha: "2026-01-28",
      titulo: "Nueva galería: temporada 2025",
      resumen: "Subimos fotos de los eventos destacados y premiaciones.",
      cover: "news/nov-3.jpg",
      cuerpo:
        "Ya está disponible la galería de la temporada anterior con fotos por fecha. Si querés que agreguemos tu álbum, contactanos.",
      galeria: [],
    },
  ],

  // ✅ Eventos / Torneos (para Calendario)
  eventos: [
    {
      id: "evt-1",
      titulo: "Torneo Provincial",
      sede: "Capital",
      modalidad: "MTB",
      fecha_evento: "2026-03-21",
      poster: "events/evt-1.jpg",
      descripcion: "Texto opcional...",
      inscripcion: {
        abre: "2026-02-20",
        cierra: "2026-03-18",
        url: "https://...",
      },
    },
  ],

  // ✅ Galería (opcional en config)
  // Recomendado: NO cargar muchas fotos acá. Para una galería grande,
  // usá /public/feds/<slug>/galeria/galeria.json (ver galeria.source = "json")
  //
  // - source:
  //   - "json"   => Galeria.jsx intentará fetch a: /feds/<slug>/galeria/galeria.json
  //   - "inline" => usa lo definido en albums/items
  //
  // Nota: src es relativo a /feds/<slug>/ (ej: "galeria/provincial-2026/01.webp")
  galeria: {
    source: "json",
    // Fallback mínimo para DEMO si no existe el JSON (podés borrarlo si querés)
    albums: [
      {
        id: "temporada-2025",
        title: "Temporada 2025",
        date: "2025-12-15",
        cover: "galeria/temporada-2025/cover.webp",
        items: [
          { src: "galeria/temporada-2025/01.webp", alt: "Podio", tag: "podio" },
          { src: "galeria/temporada-2025/02.webp", alt: "Largada", tag: "carrera" },
          { src: "galeria/temporada-2025/03.webp", alt: "Pelotón", tag: "carrera" },
          { src: "galeria/temporada-2025/04.webp", alt: "Premiación", tag: "podio" },
        ],
      },
    ],
  },

  // ✅ Reglamentos (opcional en config)
  // Recomendado: no hardcodear PDFs acá. Para mantener edición simple:
  // - subir PDFs a /public/feds/<slug>/reglamentos/
  // - editar /public/feds/<slug>/reglamentos/reglamentos.json
  //
  // - source:
  //   - "json"   => Reglamentos.jsx intentará fetch a: /feds/<slug>/reglamentos/reglamentos.json
  //   - "inline" => usa lo definido en docs/items
  //
  // Estructura docs:
  // {
  //   id, titulo, descripcion?, categoria?, tags?, file, updated?, size?, obligatorio?
  // }
  // file: "reglamentos/archivo.pdf" (relativo a /feds/<slug>/)
  reglamentos: {
    source: "json",
    // Fallback mínimo para DEMO si no existe el JSON (podés borrarlo si querés)
    docs: [
      {
        id: "reg-2026",
        titulo: "Reglamento General 2026",
        descripcion: "Versión vigente con categorías, equipamiento y penalizaciones.",
        categoria: "General",
        tags: ["categorías", "penalizaciones", "equipamiento"],
        file: "reglamentos/reglamento-general-2026.pdf",
        updated: "2026-02-10",
        obligatorio: true,
      },
      {
        id: "anexo-tecnico",
        titulo: "Anexo Técnico MTB",
        descripcion: "Especificaciones técnicas y criterios de seguridad.",
        categoria: "MTB",
        tags: ["mtb", "seguridad"],
        file: "reglamentos/anexo-tecnico-mtb.pdf",
        updated: "2026-01-15",
      },
    ],
  },

  // ✅ Sponsors (se muestran global al final por TemplateClassic)
  sponsors: [
    { id: "sp-1", nombre: "Sponsor 1", logo: "sponsors/sp-1.png", url: "https://example.com" },
    { id: "sp-2", nombre: "Sponsor 2", logo: "sponsors/sp-2.png", url: "https://example.com" },
    { id: "sp-3", nombre: "Sponsor 3", logo: "sponsors/sp-3.png", url: "https://example.com" },
  ],
};

const REGISTRY = {
  demo: DEMO,
};

export function getFederacionConfig(slug) {
  const key = (slug || "").toLowerCase().trim();
  if (key && REGISTRY[key]) return REGISTRY[key];

  // fallback: si el slug no existe, igual renderiza con una config derivada
  return {
    ...DEMO,
    slug: key || "demo",
    nombre: key ? `FAMF ${titleize(key)}` : DEMO.nombre,

    // Importante: que el fallback también apunte a JSON para que sea fácil cargar contenido
    galeria: {
      ...(DEMO.galeria || {}),
      source: "json",
    },
    reglamentos: {
      ...(DEMO.reglamentos || {}),
      source: "json",
    },
  };
}

export function listFederaciones() {
  return Object.values(REGISTRY);
}

// Helpers
function titleize(s) {
  return String(s)
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
