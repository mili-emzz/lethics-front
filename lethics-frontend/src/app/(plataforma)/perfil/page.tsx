"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function PerfilPage() {
  const router = useRouter();
  const { usuario, progreso, cerrarSesionUsuario } = useApp();

  const handleSalir = async () => {
    await cerrarSesionUsuario();
    toast.info("Sesión cerrada correctamente.");
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-[1601px] px-4 py-6 md:px-8 md:py-8">
      <section className="mx-auto flex min-h-[600px] flex-col items-center justify-center rounded-[24px] border border-[#808080] bg-white p-6 md:p-12">
        <div className="w-full max-w-[460px] space-y-8">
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
                <ShieldCheck className="h-5 w-5 text-[#3E4B8F]" aria-hidden="true" />
                <div>
                  <p className="type-small font-bold text-[#1E1E1E] capitalize">
                    Rol: {usuario?.rol || "estudiante"}
                  </p>
                  <p className="type-small text-[#595959]">
                    Racha actual: {progreso.rachaDias} días
                    {progreso.mejorRacha !== undefined ? ` · Mejor racha: ${progreso.mejorRacha}` : ""}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-4">
              <Link
                href="/recuperar-contrasena"
                className="type-btn flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors"
              >
                <KeyRound className="h-5 w-5" aria-hidden="true" />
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
