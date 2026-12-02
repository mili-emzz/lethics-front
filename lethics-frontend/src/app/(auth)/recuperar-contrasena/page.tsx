"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RecuperarContrasenaSchema,
  RecuperarContrasenaFormData,
  RestablecerContrasenaSchema,
  RestablecerContrasenaFormData
} from "@/lib/validations";
import { authService } from "@/services";
import { IndicadorRequisitosContrasena } from "@/components/auth/IndicadorRequisitosContrasena";
import { LethicsLogo } from "@/components/layout/LethicsLogo";
import { Pending } from "@/components/ui/pending";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export default function RecuperarContrasenaPage() {
  const router = useRouter();
  const [pasoRestablecer, setPasoRestablecer] = useState(false);
  const [cargandoSolicitud, setCargandoSolicitud] = useState(false);
  const [cargandoReset, setCargandoReset] = useState(false);

  const formSolicitud = useForm<RecuperarContrasenaFormData>({
    resolver: zodResolver(RecuperarContrasenaSchema),
    defaultValues: {
      correo: ""
    }
  });

  const formReset = useForm<RestablecerContrasenaFormData>({
    resolver: zodResolver(RestablecerContrasenaSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      token: "",
      nuevaContrasena: "",
      confirmarContrasena: ""
    }
  });

  const nuevaContrasenaActual = useWatch({
    control: formReset.control,
    name: "nuevaContrasena",
    defaultValue: ""
  });
  const confirmarNuevaActual = useWatch({
    control: formReset.control,
    name: "confirmarContrasena",
    defaultValue: ""
  });

  const onSolicitar = async (data: RecuperarContrasenaFormData) => {
    setCargandoSolicitud(true);
    formSolicitud.reset({ correo: "" });
    try {
      await authService.recuperarContrasena(data.correo);
      setPasoRestablecer(true);
      toast.success("Solicitud recibida. Si la cuenta existe, recibirás tu token por correo.");
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error ? err.message : "Error al solicitar restablecimiento.";
      toast.error(mensaje);
    } finally {
      setCargandoSolicitud(false);
    }
  };

  const onRestablecer = async (data: RestablecerContrasenaFormData) => {
    setCargandoReset(true);
    formReset.reset({
      token: "",
      nuevaContrasena: "",
      confirmarContrasena: ""
    });
    try {
      await authService.restablecerContrasena(data.token, data.nuevaContrasena);
      toast.success("Contraseña actualizada correctamente. Inicia sesión con tu nueva clave.");
      router.push("/login");
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error ? err.message : "No se pudo restablecer la contraseña.";
      toast.error(mensaje);
    } finally {
      setCargandoReset(false);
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
            <h1 className="type-h1 text-[#3E4B8F] text-center">
              {pasoRestablecer ? "Restablece tu contraseña" : "Recupera tu contraseña"}
            </h1>
            <div className="h-[1px] w-full bg-[#B2B2B2]" />
          </div>

          {!pasoRestablecer ? (
            <>
              <p className="type-body-lectura text-[#3D3D3D] text-left">
                Coloca aquí tu correo para enviarte un token temporal de recuperación de un solo uso
                (vigencia de 15 minutos).
              </p>

              <form onSubmit={formSolicitud.handleSubmit(onSolicitar)} className="space-y-6">
                <div className="space-y-1.5">
                  <label htmlFor="rec-correo" className="type-label block text-[#1E1E1E]">
                    Correo electrónico
                  </label>
                  <input
                    id="rec-correo"
                    type="email"
                    autoComplete="email"
                    placeholder="Inserte su correo electrónico"
                    className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
                    {...formSolicitud.register("correo")}
                  />
                  {formSolicitud.formState.errors.correo && (
                    <p className="type-small pl-4 font-medium text-[#C83E00]">
                      {formSolicitud.formState.errors.correo.message}
                    </p>
                  )}
                </div>

                <Pending isPending={cargandoSolicitud}>
                  <button
                    type="submit"
                    className="type-btn flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors data-[pending]:opacity-65 data-[pending]:cursor-wait cursor-pointer"
                  >
                    {cargandoSolicitud ? "Enviando..." : "Enviar correo de recuperación"}
                  </button>
                </Pending>
              </form>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    formSolicitud.reset({ correo: "" });
                    setPasoRestablecer(true);
                  }}
                  className="type-small inline-flex min-h-[44px] items-center font-semibold text-[#3E4B8F] underline underline-offset-4 hover:opacity-80 cursor-pointer"
                >
                  Ya tengo un token de recuperación
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-6">
              <div className="rounded-[24px] border border-emerald-400 bg-white p-5 flex items-start gap-3">
                <CheckCircle2
                  className="h-6 w-6 text-emerald-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="type-small text-[#3D3D3D]">
                  Revisa tu correo electrónico y pega aquí el token de 43 caracteres junto con tu
                  nueva contraseña.
                </p>
              </div>

              <form onSubmit={formReset.handleSubmit(onRestablecer)} className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="reset-token" className="type-label block text-[#1E1E1E]">
                    Token de recuperación
                  </label>
                  <input
                    id="reset-token"
                    type="password"
                    autoComplete="off"
                    placeholder="Pega el token recibido por correo"
                    className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
                    {...formReset.register("token")}
                  />
                  {formReset.formState.errors.token && (
                    <p className="type-small pl-4 font-medium text-[#C83E00]">
                      {formReset.formState.errors.token.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reset-nueva" className="type-label block text-[#1E1E1E]">
                    Nueva contraseña
                  </label>
                  <input
                    id="reset-nueva"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Mínimo 8 caracteres, 1 mayúscula y 1 número"
                    aria-invalid={Boolean(formReset.formState.errors.nuevaContrasena)}
                    className={`type-body min-h-[52px] w-full rounded-full border bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959] ${
                      formReset.formState.errors.nuevaContrasena
                        ? "border-[#C83E00]"
                        : "border-[#767676]"
                    }`}
                    {...formReset.register("nuevaContrasena")}
                  />
                  <IndicadorRequisitosContrasena
                    contrasena={nuevaContrasenaActual}
                    confirmarContrasena={confirmarNuevaActual}
                    mostrarConfirmacion
                  />
                  {formReset.formState.errors.nuevaContrasena && (
                    <p role="alert" className="type-small pl-4 font-medium text-[#C83E00]">
                      {formReset.formState.errors.nuevaContrasena.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reset-confirmar" className="type-label block text-[#1E1E1E]">
                    Confirma tu nueva contraseña
                  </label>
                  <input
                    id="reset-confirmar"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repite tu nueva contraseña"
                    aria-invalid={Boolean(formReset.formState.errors.confirmarContrasena)}
                    className={`type-body min-h-[52px] w-full rounded-full border bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959] ${
                      formReset.formState.errors.confirmarContrasena
                        ? "border-[#C83E00]"
                        : "border-[#767676]"
                    }`}
                    {...formReset.register("confirmarContrasena")}
                  />
                  {formReset.formState.errors.confirmarContrasena && (
                    <p role="alert" className="type-small pl-4 font-medium text-[#C83E00]">
                      {formReset.formState.errors.confirmarContrasena.message}
                    </p>
                  )}
                </div>

                <Pending isPending={cargandoReset}>
                  <button
                    type="submit"
                    className="type-btn flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors data-[pending]:opacity-65 data-[pending]:cursor-wait cursor-pointer"
                  >
                    {cargandoReset ? "Actualizando..." : "Guardar nueva contraseña"}
                  </button>
                </Pending>
              </form>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    formReset.reset({
                      token: "",
                      nuevaContrasena: "",
                      confirmarContrasena: ""
                    });
                    setPasoRestablecer(false);
                  }}
                  className="type-small inline-flex min-h-[44px] items-center text-[#595959] hover:text-[#1E1E1E] cursor-pointer"
                >
                  Solicitar otro correo
                </button>
              </div>
            </div>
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
