"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RecuperarContrasenaSchema, RecuperarContrasenaFormData } from "@/lib/validations";
import { authService } from "@/services/mocks";
import { LethicsLogo } from "@/components/layout/LethicsLogo";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export default function RecuperarContrasenaPage() {
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RecuperarContrasenaFormData>({
    resolver: zodResolver(RecuperarContrasenaSchema)
  });

  const onSubmit = async (data: RecuperarContrasenaFormData) => {
    setCargando(true);
    try {
      await authService.recuperarContrasena(data.correo);
      setEnviado(true);
      toast.success("Enlace de recuperación enviado a tu correo.");
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : "Error al solicitar restablecimiento.";
      toast.error(mensaje);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FFF5EC] px-4 py-12 flex items-center justify-center">
      <Link
        href="/login"
        aria-label="Volver a iniciar sesión"
        className="fixed left-5 top-5 md:left-7 md:top-7 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#3E4B8F] text-white shadow-[4px_4px_2px_rgba(0,0,0,0.25)] hover:bg-[#323D75] transition-colors"
      >
        <ArrowLeft className="h-6 w-6" aria-hidden="true" />
      </Link>

      <main
        id="contenido-principal"
        className="w-full max-w-[540px] mx-auto flex flex-col items-center gap-10"
      >
        <LethicsLogo href="/" size="lg" />

        <div className="w-full space-y-7">
          <div className="space-y-4">
            <h1 className="type-h1 text-[#3E4B8F] text-center">Recupera tu contraseña</h1>
            <div className="h-[1px] w-full bg-[#B2B2B2]" />
          </div>

          <p className="type-body-lectura text-[#3D3D3D] text-left">
            Coloca aquí tu correo para buscar tu usuario y enviarte un correo de recuperación de
            contraseña.
          </p>

          {enviado ? (
            <div className="rounded-[24px] border border-emerald-400 bg-white p-6 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-700 mx-auto" aria-hidden="true" />
              <p className="type-h3 text-[#1E1E1E]">Correo enviado con éxito</p>
              <p className="type-body text-[#3D3D3D]">
                Revisa tu bandeja de entrada para restablecer tu contraseña.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-1.5">
                <label htmlFor="rec-correo" className="type-label block text-[#1E1E1E]">
                  Correo electrónico
                </label>
                <input
                  id="rec-correo"
                  type="email"
                  placeholder="Inserte su correo electrónico"
                  className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
                  {...register("correo")}
                />
                {errors.correo && (
                  <p className="type-small pl-4 font-medium text-[#C83E00]">
                    {errors.correo.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="type-btn flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {cargando ? "Enviando..." : "Enviar correo de recuperación"}
              </button>
            </form>
          )}

          <div className="text-center pt-2">
            <Link
              href="/login"
              className="type-btn inline-flex min-h-[44px] items-center text-[#3E4B8F] underline underline-offset-4 hover:opacity-80"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
