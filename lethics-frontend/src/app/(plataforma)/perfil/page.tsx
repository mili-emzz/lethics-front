"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { TamanoLetra } from "@/types";
import {
  ChevronDown,
  KeyRound,
  LogOut,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Type
} from "lucide-react";
import { toast } from "sonner";

const OPCIONES_TAMANO_LETRA: ReadonlyArray<{
  valor: TamanoLetra;
  etiqueta: string;
  porcentaje: string;
}> = [
  { valor: "pequeno", etiqueta: "Compacta", porcentaje: "90%" },
  { valor: "normal", etiqueta: "Estándar", porcentaje: "100%" },
  { valor: "grande", etiqueta: "Grande", porcentaje: "115%" },
  { valor: "extra", etiqueta: "Muy grande", porcentaje: "130%" }
];

export default function PerfilPage() {
  const router = useRouter();
  const { usuario, progreso, cerrarSesionUsuario, tamanoLetra, cambiarTamanoLetra } = useApp();
  const [mostrarAccesibilidad, setMostrarAccesibilidad] = useState(false);

  const indiceActual = OPCIONES_TAMANO_LETRA.findIndex((op) => op.valor === tamanoLetra);
  const opcionActiva =
    OPCIONES_TAMANO_LETRA[indiceActual >= 0 ? indiceActual : 1] || OPCIONES_TAMANO_LETRA[1];

  const ajustarPasoLetra = (direccion: -1 | 1) => {
    const baseIndex = indiceActual >= 0 ? indiceActual : 1;
    const siguienteIndex = baseIndex + direccion;
    if (siguienteIndex < 0 || siguienteIndex >= OPCIONES_TAMANO_LETRA.length) return;
    const nuevaOpcion = OPCIONES_TAMANO_LETRA[siguienteIndex];
    cambiarTamanoLetra(nuevaOpcion.valor);
  };

  const handleSalir = async () => {
    await cerrarSesionUsuario();
    toast.info("Sesión cerrada correctamente.");
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-[1601px] px-4 py-6 md:px-8 md:py-8">
      <section className="mx-auto flex min-h-[600px] flex-col items-center justify-center rounded-[24px] border border-[#808080] bg-white p-6 md:p-12">
        <div className="w-full max-w-[500px] space-y-8">
          <h1 className="type-h1 text-center text-[#3E4B8F]">Mi Perfil</h1>

          <div className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="perfil-nombre" className="type-label block text-[#1E1E1E]">
                Nombre completo
              </label>
              <input
                id="perfil-nombre"
                type="text"
                readOnly
                value={usuario?.nombreCompleto || ""}
                className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-[#F4F8FD]/50 px-6 text-[#1E1E1E]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="perfil-correo" className="type-label block text-[#1E1E1E]">
                Correo electrónico verificado
              </label>
              <input
                id="perfil-correo"
                type="email"
                readOnly
                value={usuario?.correo || ""}
                className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-[#F4F8FD]/50 px-6 text-[#1E1E1E]"
              />
            </div>

            <div className="rounded-2xl border border-[#D8D8D8] bg-[#FFF5EC]/60 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#3E4B8F]" aria-hidden="true" />
                <div>
                  <p className="type-small font-bold text-[#1E1E1E] capitalize">
                    Rol: {usuario?.rol || "estudiante"}
                  </p>
                  <p className="type-small text-[#595959]">
                    Racha actual: {progreso.rachaDias} días
                    {progreso.mejorRacha !== undefined
                      ? ` · Mejor racha: ${progreso.mejorRacha}`
                      : ""}
                  </p>
                </div>
              </div>
            </div>

            {/* ACCESIBILIDAD: TAMAÑO DE LETRA */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => setMostrarAccesibilidad((prev) => !prev)}
                aria-expanded={mostrarAccesibilidad}
                aria-controls="panel-accesibilidad-letra"
                className="type-btn flex min-h-[52px] w-full items-center justify-between gap-3 rounded-full border-2 border-[#3E4B8F] bg-white px-5 sm:px-6 text-[#3E4B8F] hover:bg-[#F4F8FD] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 text-left">
                  <Type className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Accesibilidad: Tamaño de letra</span>
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  <span className="type-small rounded-full bg-[#FFEBC2] px-3 py-0.5 font-bold text-[#8A5300]">
                    {opcionActiva.porcentaje}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 transition-transform duration-200 motion-reduce:transition-none ${
                      mostrarAccesibilidad ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {mostrarAccesibilidad && (
                <div
                  id="panel-accesibilidad-letra"
                  className="rounded-2xl border border-[#D8D8D8] bg-[#F4F8FD] p-5 space-y-4"
                >
                  <div className="space-y-1">
                    <h2 className="type-h3 text-[#1E1E1E]">Ajustar tamaño de letra</h2>
                    <p className="type-small text-[#3D3D3D]">
                      Cambia la escala del texto en toda la plataforma sin alterar el zoom de la
                      ventana.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-full border border-[#D8D8D8] bg-white p-1.5">
                    <button
                      type="button"
                      onClick={() => ajustarPasoLetra(-1)}
                      disabled={indiceActual <= 0}
                      aria-label="Disminuir tamaño de letra"
                      className="type-btn inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-[#767676] bg-white px-4 text-[#1E1E1E] hover:border-[#3E4B8F] hover:bg-[#F4F8FD] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                      <span>A-</span>
                    </button>

                    <div aria-live="polite" className="text-center px-2">
                      <p className="type-small font-bold text-[#3E4B8F]">
                        {opcionActiva.etiqueta} ({opcionActiva.porcentaje})
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => ajustarPasoLetra(1)}
                      disabled={indiceActual >= OPCIONES_TAMANO_LETRA.length - 1}
                      aria-label="Aumentar tamaño de letra"
                      className="type-btn inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-[#767676] bg-white px-4 text-[#1E1E1E] hover:border-[#3E4B8F] hover:bg-[#F4F8FD] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>A+</span>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Seleccionar nivel de tamaño de letra"
                    className="grid grid-cols-2 gap-2.5"
                  >
                    {OPCIONES_TAMANO_LETRA.map((opcion) => {
                      const activo = opcion.valor === tamanoLetra;
                      return (
                        <button
                          key={opcion.valor}
                          type="button"
                          role="radio"
                          aria-checked={activo}
                          onClick={() => cambiarTamanoLetra(opcion.valor)}
                          className={`type-small flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2 font-bold transition-colors cursor-pointer ${
                            activo
                              ? "border-2 border-[#3E4B8F] bg-[#3E4B8F] text-white"
                              : "border-[#767676] bg-white text-[#1E1E1E] hover:border-[#3E4B8F] hover:bg-[#FFF5EC]"
                          }`}
                        >
                          <span>{opcion.etiqueta}</span>
                          <span className={activo ? "text-[#FFEBC2]" : "text-[#595959]"}>
                            {opcion.porcentaje}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-[#D8D8D8] bg-white p-3.5">
                    <p className="type-body-lectura text-[#1E1E1E]">
                      Vista previa: Así se verá el texto en tus lecciones, cuestionarios y casos
                      éticos.
                    </p>
                  </div>

                  {tamanoLetra !== "normal" && (
                    <button
                      type="button"
                      onClick={() => {
                        cambiarTamanoLetra("normal");
                        toast.info("Tamaño de letra restablecido al 100%.");
                      }}
                      className="type-small inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#3E4B8F] bg-white px-4 font-bold text-[#3E4B8F] hover:bg-[#EAEAF1] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Restablecer tamaño original (100%)</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="pt-2 space-y-4">
              <Link
                href="/recuperar-contrasena"
                className="type-btn flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors"
              >
                <KeyRound className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Restablecer contraseña por correo</span>
              </Link>

              <button
                type="button"
                onClick={handleSalir}
                className="type-small flex min-h-[44px] w-full items-center justify-center gap-2 font-bold text-[#595959] hover:text-[#C83E00] transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
