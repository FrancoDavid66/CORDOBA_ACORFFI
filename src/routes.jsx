// src/routes.jsx
import React from "react";
import { Navigate } from "react-router-dom";

import FederationLayout from "./pages/fed/FederationLayout.jsx";
import Home from "./pages/fed/Home.jsx";
import About from "./pages/fed/About.jsx";
import Calendario from "./pages/fed/Calendario.jsx";
import Reglamentos from "./pages/fed/Reglamentos.jsx";
import Modalidades from "./pages/fed/Modalidades.jsx";
import Resultados from "./pages/fed/Resultados.jsx";
import Inscripcion from "./pages/fed/Inscripcion.jsx";
import NotFound from "./pages/NotFound.jsx";

const routes = [
  { path: "/", element: <Navigate to="/f/acorffi/home" replace /> },

  {
    path: "/f/:slug",
    element: <FederationLayout />,
    children: [
      { index: true, element: <Navigate to="home" replace /> },

      // ✅ Páginas reales
      { path: "home", element: <Home /> },
      { path: "about", element: <About /> },
      { path: "calendario", element: <Calendario /> },
      { path: "reglamentos", element: <Reglamentos /> },
      { path: "modalidades", element: <Modalidades /> },
      { path: "resultados", element: <Resultados /> },
      { path: "inscripcion", element: <Inscripcion /> },
    ],
  },

  { path: "*", element: <NotFound /> },
];

export default routes;