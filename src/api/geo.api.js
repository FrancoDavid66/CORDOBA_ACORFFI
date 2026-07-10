// src/api/geo.api.js
// Provincias y localidades de Argentina desde la API Django.
// GET {BASE}/provinces/   y   GET {BASE}/localities/?province=<id>

import api from "./inscripcion.api.js";

export async function getProvinces() {
  const { data } = await api.get("/provinces/");
  return Array.isArray(data) ? data : (Array.isArray(data?.results) ? data.results : []);
}

export async function getLocalities(provinceId) {
  if (!provinceId) return [];
  const { data } = await api.get("/localities/", { params: { province: provinceId } });
  return Array.isArray(data) ? data : (Array.isArray(data?.results) ? data.results : []);
}