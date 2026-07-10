import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 text-center">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
          <div className="text-sm text-white/60">Error 404</div>
          <h1 className="mt-2 text-2xl font-semibold">Página no encontrada</h1>
          <p className="mt-2 text-sm text-white/70">
            La ruta no existe o fue movida. Volvé al inicio para seguir navegando.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/f/demo/home"
              className="rounded-2xl bg-white px-4 py-2.5 text-sm font-medium text-black hover:bg-white/90"
            >
              Ir a Demo
            </Link>

            <Link
              to="/"
              className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
            >
              Inicio
            </Link>
          </div>
        </div>

        <div className="mt-6 text-xs text-white/40">
          Tip: con HashRouter la URL se ve así: <span className="text-white/60">#/f/demo/home</span>
        </div>
      </div>
    </div>
  );
}
