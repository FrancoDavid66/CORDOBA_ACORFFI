// src/api/eventos.api.js
// Lee los eventos publicados de una federación desde la API Django.
// GET {BASE}/events/?federation=<slug>

import api from "./inscripcion.api.js";

export async function getEventos(federation) {
  const params = federation ? { federation } : {};
  // eslint-disable-next-line no-console
  console.log("[ACORFFI] getEventos() pidiendo federación:", federation);
  try {
    const { data } = await api.get("/events/", { params });
    const list = Array.isArray(data) ? data : (Array.isArray(data?.results) ? data.results : []);
    // eslint-disable-next-line no- con sole
    console.log("[ACORFFI] getEventos() recibió", list.length, "eventos:", list);
    return list;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("[ACORFFI] getEventos() falló:", e?.message);
    throw e;
  }
}

export default getEventos;