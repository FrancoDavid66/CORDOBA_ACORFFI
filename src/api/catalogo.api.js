// src/api/catalogo.api.js
// Modalidades y categorías desde la API Django (listas independientes).
// GET {BASE}/modalities/   y   GET {BASE}/categories/

import api from "./inscripcion.api.js";

export async function getModalities() {
  const { data } = await api.get("/modalities/");
  const list = Array.isArray(data) ? data : (Array.isArray(data?.results) ? data.results : []);
  return list.map((x) => x.name).filter(Boolean);
}

export async function getCategories() {
  const { data } = await api.get("/categories/");
  const list = Array.isArray(data) ? data : (Array.isArray(data?.results) ? data.results : []);
  return list.map((x) => x.name).filter(Boolean);
}