import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Loader({ slug, messages, className = "" }) {
  const logoSrc = `/feds/shared/${(slug || "acorffi").toLowerCase()}.webp`;
  const onErr = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/feds/shared/logo.svg"; };
  const msgs = messages && messages.length ? messages : ["Cargando…"];
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % msgs.length), 1400);
    return () => clearInterval(id);
  }, [msgs.length]);

  return (
    <div className={`flex flex-col items-center justify-center py-16 ${className}`}>
      <div className="relative grid h-24 w-24 place-items-center">
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ border: "2px solid transparent", borderTopColor: "#C9A227", borderRightColor: "rgba(201,162,39,0.4)" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute inset-2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(201,162,39,0.28), transparent 70%)", filter: "blur(8px)" }}
          animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.85, 1.12, 0.85] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.img
          src={logoSrc}
          onError={onErr}
          alt=""
          aria-hidden="true"
          className="relative h-12 w-auto object-contain"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3 }}
          className="mt-5 text-sm font-medium"
          style={{ color: "var(--acor-muted)" }}
        >
          {msgs[i]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}