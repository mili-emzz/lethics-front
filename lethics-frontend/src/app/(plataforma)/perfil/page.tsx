"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { Pending } from "@/components/ui/pending";
import { ArrowRight, LogOut } from "lucide-react";
import { toast } from "sonner";

export default function PerfilPage() {
  const router = useRouter();
  const { usuario, cerrarSesionUsuario } = useApp();

  const [nombre, setNombre] = useState(usuario?.nombreCompleto || "Ana María López Mendoza");
  const [correo, setCorreo] = useState(usuario?.correo || "ejemplo@gmail.com");
  const [contrasena, setContrasena] = useState("••••••••••••••••");
  const [guardando, setGuardando] = useState(false);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    await new Promise((r) => setTimeout(r, 350));
    setGuardando(false);
    toast.success("Cambios de perfil guardados correctamente.");
  };

  const handleSalir = async () => {
    await cerrarSesionUsuario();
    toast.info("Sesión cerrada.");
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-[1601px] px-4 py-6 md:px-8 md:py-8">
      <section className="mx-auto flex min-h-[600px] flex-col items-center justify-center rounded-[24px] border border-[#808080] bg-white p-6 md:p-12">
        <div className="w-full max-w-[460px] space-y-8">
          <h1 className="type-h1 text-center text-[#3E4B8F]">Editar Perfil</h1>

          <form onSubmit={handleGuardar} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="perfil-nombre" className="type-label block text-[#1E1E1E]">
                Nombre completo
              </label>
              <input
                id="perfil-nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] focus:border-[#3E4B8F]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="perfil-correo" className="type-label block text-[#1E1E1E]">
                Correo electrónico
              </label>
              <input
                id="perfil-correo"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] focus:border-[#3E4B8F]"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="perfil-pass" className="type-label block text-[#1E1E1E]">
                Contraseña
              </label>
              <input
                id="perfil-pass"
                type="password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] focus:border-[#3E4B8F]"
              />
            </div>

            <div className="pt-2 space-y-4">
              <Pending isPending={guardando}>
                <button
                  type="submit"
                  className="type-btn flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors data-[pending]:opacity-65 data-[pending]:cursor-wait cursor-pointer"
                >
                  <span>{guardando ? "Guardando..." : "Guardar cambios"}</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </Pending>

              <button
                type="button"
                onClick={handleSalir}
                className="type-small flex min-h-[44px] w-full items-center justify-center gap-2 font-bold text-[#595959] hover:text-[#C83E00] transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
