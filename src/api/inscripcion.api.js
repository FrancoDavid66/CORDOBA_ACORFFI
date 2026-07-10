// src/api/inscripcion.api.js
// Cliente de inscripción → backend Django/DRF (PreRegistrationView).
//
// La URL base es CONFIGURABLE por variable de entorno (Vite):
//   Creá un archivo .env en la raíz del proyecto con:
//     VITE_API_URL=https://web-production-a852f.up.railway.app/api/v1
//
//   OJO: en tu front anterior el baseURL tenía prefijo /famf/. Si tu backend
//   usa ese prefijo, poné:
//     VITE_API_URL=https://web-production-a852f.up.railway.app/famf/api/v1
//
// Si no definís la variable, usa el valor por defecto de abajo.

import axios from "axios";

const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_URL) ||
  "https://web-production-a852f.up.railway.app/famf/api/v1";

// eslint-disable-next-line no-console
console.log("%c[ACORFFI] API_BASE =", "color:#2E9BD6;font-weight:bold", API_BASE);

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

// --- LOGS de cada request/response para depurar la conexión ---
api.interceptors.request.use((config) => {
  // eslint-disable-next-line no-console
  console.log("[ACORFFI] →", (config.method || "get").toUpperCase(), (config.baseURL || "") + (config.url || ""), config.params || "");
  return config;
});

api.interceptors.response.use(
  (res) => {
    // eslint-disable-next-line no-console
    console.log("[ACORFFI] ✓", res.status, res.config.url, Array.isArray(res.data) ? `(${res.data.length} items)` : res.data);
    return res;
  },
  (error) => {
    // eslint-disable-next-line no-console
    console.error(
      "[ACORFFI] ✗ ERROR",
      error?.config?.url,
      "| status:", error?.response?.status ?? "(sin respuesta)",
      "| mensaje:", error?.message,
      "| data:", error?.response?.data
    );
    if (!error?.response) {
      // eslint-disable-next-line no-console
      console.error("[ACORFFI] Sin respuesta del servidor → suele ser CORS, URL mal, o backend caído. Revisá la pestaña Network.");
    }
    return Promise.reject(error);
  }
);

/**
 * Envía una preinscripción.
 * payload debe usar EXACTAMENTE los nombres de campo del modelo Django:
 * email, fullName, birthDate, dni, country, province, locality,
 * modality, category, competitionWeight, height, phone, instagram, trainer, event
 */
export async function createPreRegistration(payload) {
  const { data } = await api.post("/PreRegistrationView/", payload);
  return data;
}

export { API_BASE };
export default api;