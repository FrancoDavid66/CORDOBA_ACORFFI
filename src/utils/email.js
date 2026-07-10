// src/utils/email.js
// Manda los DATOS del formulario a las plantillas de EmailJS.
// Las credenciales (service, public key, IDs de plantilla) se piden al BACKEND
// (endpoint /email-config/). Si el backend no responde, usa el FALLBACK de abajo.
// El destinatario de cada mail se configura en EmailJS ("To Email" de cada plantilla).

import emailjs from "@emailjs/browser";

const API_BASE = import.meta.env.VITE_API_URL || "https://web-production-a852f.up.railway.app/famf/api/v1";

// Respaldo por si el backend no está disponible
const FALLBACK = {
  service_id: "service_soiecur",
  public_key: "i_NVru_5O1nhFJ0re",
  template_atleta: "template_vunrnaa",
  template_federacion: "template_2b1petm",
};

let _cfg = null;
async function getEmailConfig() {
  if (_cfg) return _cfg;
  try {
    const r = await fetch(`${API_BASE}/email-config/`);
    if (r.ok) {
      const data = await r.json();
      _cfg = { ...FALLBACK, ...data };
      return _cfg;
    }
  } catch (e) {
    // si falla, seguimos con el fallback
  }
  _cfg = FALLBACK;
  return _cfg;
}

export async function sendInscripcionEmails({ form, eventName, eventDate, federation, selections }) {
  const cfg = await getEmailConfig();
  if (!cfg.service_id || !cfg.public_key) {
    // eslint-disable-next-line no-console
    console.warn("[FAMF] EmailJS sin credenciales.");
    return;
  }

  const to_modalidades = (selections || []).map((s) => `${s.modality} — ${s.category}`).join("  •  ") || "—";
  const to_modality = (selections || []).map((s) => s.modality).join(", ") || "—";
  const to_category = (selections || []).map((s) => s.category).join(", ") || "—";
  // Sub-tabla HTML (una fila por modalidad). EmailJS la inserta tal cual.
  const to_modalidades_html = (selections || [])
    .map((s) => `<tr><td style="padding:6px 10px 6px 0;color:#0A2A52;font-weight:bold;font-size:13px;border-bottom:1px solid #e3ecf6;">${s.modality}</td><td style="padding:6px 0;color:#1a2b3c;font-size:13px;border-bottom:1px solid #e3ecf6;">${s.category}</td></tr>`)
    .join("") || `<tr><td colspan="2" style="padding:6px 0;color:#1a2b3c;font-size:13px;">—</td></tr>`;

  const base = {
    to_name: form.fullName || "—",
    to_email: form.email || "—",
    to_dni: form.dni || "—",
    to_birthDate: form.birthDate || "—",
    to_phone: form.phone || "—",
    to_country: form.country || "—",
    to_province: form.province || "—",
    to_locality: form.locality || "—",
    to_competitionWeight: form.competitionWeight || "—",
    to_height: form.height || "—",
    to_trainer: form.trainer || "—",
    to_instagram: form.instagram || "—",
    to_event: eventName || "—",
    to_event_date: eventDate || "A confirmar",
    to_federation: (federation || "").toUpperCase(),
    to_modalidades,
    to_modalidades_html,
    to_modality,
    to_category,
    photo_url: "",
    fecha_envio: new Date().toLocaleString("es-AR"),
  };

  async function enviar(template, etiqueta) {
    if (!template) return;
    try {
      await emailjs.send(cfg.service_id, template, base, cfg.public_key);
      // eslint-disable-next-line no-console
      console.log(`[FAMF] Mail enviado (${etiqueta}).`);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(`[FAMF] Falló el mail (${etiqueta}):`, e?.text || e?.message || e);
    }
  }

  await enviar(cfg.template_atleta, "atleta");
  await enviar(cfg.template_federacion, "federación");
}

export default sendInscripcionEmails;