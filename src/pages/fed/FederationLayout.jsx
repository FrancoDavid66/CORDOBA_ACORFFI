// src/pages/fed/FederationLayout.jsx
import React, { useEffect, useMemo } from "react";
import { Outlet, useParams, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

import PageShell from "../../components/layout/PageShell.jsx";
import TemplateClassic from "../../templates/TemplateClassic.jsx";
import { getFederacionConfig } from "../../federaciones/configs/index.js";
import FedHeader from "../../components/fed/FedHeader.jsx";
import ThemeProvider from "../../components/theme/ThemeProvider.jsx";

const NAV_ITEMS = [
  { key: "home", label: "Home" },
  { key: "calendario", label: "Calendario" },
  { key: "modalidades", label: "Modalidades" },
  { key: "resultados", label: "Resultados" },
  { key: "about", label: "Nosotros" },
];

export default function FederationLayout() {
  const { slug } = useParams();
  const location = useLocation();
  const cfg = useMemo(() => getFederacionConfig(slug), [slug]);
  const base = `/f/${cfg.slug}`;

  // Cada cambio de página arranca arriba
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <ThemeProvider>
      <PageShell theme={cfg.theme} title={cfg.nombre} animate={false}>
        <TemplateClassic nav={<FedHeader cfg={cfg} base={base} navItems={NAV_ITEMS} />}>
          {/* Transición suave al cambiar de página (entrada por ruta) */}
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </TemplateClassic>
      </PageShell>
    </ThemeProvider>
  );
}