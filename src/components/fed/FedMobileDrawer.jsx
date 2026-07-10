// src/components/fed/FedMobileDrawer.jsx
import React, { useEffect, useMemo } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";

function joinPath(base, sub) {
  const b = (base || "").replace(/\/+$/, "");
  const s = (sub || "").replace(/^\/+/, "");
  return `${b}/${s}`;
}

export default function FedMobileDrawer({ open, onClose, base, cfg, navItems }) {
  // Cerrar con ESC
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Bloquear scroll del body cuando el drawer está abierto
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [open]);

  const portalTarget = useMemo(() => {
    if (typeof document === "undefined") return null;
    return document.body;
  }, []);

  if (!portalTarget) return null;

  // Transiciones suaves
  const overlayTransition = { duration: 0.22, ease: [0.22, 1, 0.36, 1] }; // easeOut suave
  const drawerSpring = { type: "spring", stiffness: 260, damping: 28, mass: 0.9 };

  return createPortal(
    <AnimatePresence>
      {open ? (
        <>
          {/* Overlay */}
          <motion.div
            className={[
              "fixed inset-0 z-[99998]",
              "bg-black/85",
              "backdrop-blur-lg",
              "supports-[backdrop-filter]:bg-black/70",
            ].join(" ")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={overlayTransition}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onClose?.();
            }}
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.aside
            id="fed-mobile-drawer"
            className={[
              "fixed right-0 top-0 z-[99999] h-full w-[88vw] max-w-[380px]",
              "border-l border-white/10 bg-black shadow-2xl",
            ].join(" ")}
            initial={{ x: 48, opacity: 0.92 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 48, opacity: 0.92 }}
            transition={drawerSpring}
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">
                  {cfg?.nombre || "Federación"}
                </div>
                <div className="truncate text-xs text-white/60">Federación Provincial</div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Cerrar
              </button>
            </div>

            <div className="p-3">
              <div className="grid gap-2">
                {(navItems || []).map((item) => (
                  <NavLink
                    key={item.key}
                    to={joinPath(base, item.key)}
                    end={item.key === "home"}
                    onClick={onClose}
                    className={({ isActive }) =>
                      [
                        "flex items-center justify-between rounded-2xl border px-4 py-3 text-sm transition",
                        "border-white/10",
                        isActive ? "bg-zinc-800 text-white" : "bg-zinc-950 text-white hover:bg-zinc-900",
                      ].join(" ")
                    }
                  >
                    <span>{item.label}</span>
                    <span className="text-white/40">→</span>
                  </NavLink>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-zinc-950 p-3">
                <div className="text-xs font-medium text-white/70">Tip</div>
                <div className="mt-1 text-xs text-white/60">
                  Tocá afuera para cerrar o presioná <span className="font-mono">Esc</span>.
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>,
    portalTarget
  );
}
