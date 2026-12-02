"use client";

import React, { useState } from "react";
import { MorphIcon } from "morphicons/react";

/** Datos de íconos de Lucide (ISC): user-round y sparkles, en formato IconNode. */
type IconoDatos = React.ComponentProps<typeof MorphIcon>["icon"];

const ICONO_USUARIO = [
  ["circle", { cx: "12", cy: "8", r: "5" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0" }]
] as unknown as IconoDatos;

const ICONO_DESTELLOS = [
  [
    "path",
    {
      d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
    }
  ],
  ["path", { d: "M20 2v4" }],
  ["path", { d: "M22 4h-4" }],
  ["circle", { cx: "4", cy: "20", r: "2" }]
] as unknown as IconoDatos;

interface TarjetaIntegranteProps {
  nombre: string;
  rol: string;
}

export function TarjetaIntegrante({ nombre, rol }: TarjetaIntegranteProps) {
  const [activa, setActiva] = useState(false);

  return (
    <li
      onMouseEnter={() => setActiva(true)}
      onMouseLeave={() => setActiva(false)}
      onClick={() => setActiva((valor) => !valor)}
      className="flex min-h-[320px] md:min-h-[360px] flex-col justify-between rounded-[29px] border border-[#D8D8D8] bg-white p-6 shadow-[4px_4px_2px_#FFEBC2] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#3E4B8F]/35 hover:shadow-[6px_8px_14px_#FFEBC2] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div
        aria-hidden="true"
        className={`flex h-14 w-14 items-center justify-center rounded-full transition-colors duration-200 ${
          activa ? "bg-[#FFDE97] text-[#8A5300]" : "bg-[#FFECC2] text-[#8A5300]"
        }`}
      >
        <MorphIcon
          icon={activa ? ICONO_DESTELLOS : ICONO_USUARIO}
          size={28}
          strokeWidth={2}
          spring={{ stiffness: 90, damping: 20 }}
          reducedMotion="user"
        />
      </div>

      <div className="space-y-2">
        <p className="type-h3 text-[#3E4B8F]">{nombre}</p>
        <p className="type-body text-[#595959]">{rol}</p>
      </div>
    </li>
  );
}
