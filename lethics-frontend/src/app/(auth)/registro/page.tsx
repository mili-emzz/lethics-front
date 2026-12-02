"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegistroCompletoSchema, RegistroCompletoFormData } from "@/lib/validations";
import { authService } from "@/services";
import { CampoFechaNacimiento } from "@/components/auth/CampoFechaNacimiento";
import { IndicadorRequisitosContrasena } from "@/components/auth/IndicadorRequisitosContrasena";
import { LethicsLogo } from "@/components/layout/LethicsLogo";
import { Pending } from "@/components/ui/pending";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function RegistroPage() {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<RegistroCompletoFormData>({
    resolver: zodResolver(RegistroCompletoSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      nombreCompleto: "",
      correo: "",
      diaNacimiento: "",
      mesNacimiento: "",
      anioNacimiento: "",
      contrasena: "",
      confirmarContrasena: "",
      rol: "estudiante"
    }
  });

  const contrasenaActual = useWatch({ control, name: "contrasena", defaultValue: "" });
  const confirmarContrasenaActual = useWatch({
    control,
    name: "confirmarContrasena",
    defaultValue: ""
  });

  const onSubmit = async (data: RegistroCompletoFormData) => {
    setCargando(true);
    setErrorServidor(null);
    reset({
      nombreCompleto: "",
      correo: "",
      diaNacimiento: "",
      mesNacimiento: "",
      anioNacimiento: "",
      contrasena: "",
      confirmarContrasena: "",
      rol: "estudiante"
    });
    try {
      await authService.registrarse({
        nombreCompleto: data.nombreCompleto,
        correo: data.correo,
        contrasena: data.contrasena,
        rol: data.rol
      });
      toast.success("Solicitud recibida. Revisa tu correo e ingresa tu código de 6 dígitos.");
      router.push(`/verificar-correo?correo=${encodeURIComponent(data.correo.trim())}`);
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : "Error al procesar el registro.";
      setErrorServidor(mensaje);
      toast.error(mensaje);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FFF5EC] px-4 py-8 md:px-10 flex items-center justify-center">
      <Link
        href="/"
        aria-label="Volver al inicio"
        className="fixed left-5 top-5 md:left-7 md:top-7 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#3E4B8F] text-white shadow-[4px_4px_2px_rgba(0,0,0,0.25)] hover:bg-[#323D75] transition-colors"
      >
        <ArrowLeft className="h-6 w-6" aria-hidden="true" />
      </Link>

      <main
        id="contenido-principal"
        className="mx-auto w-full max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-16 pt-10 lg:pt-0"
      >
        <div className="lg:col-span-6 flex flex-col items-center justify-center gap-10">
          <LethicsLogo href="/" size="lg" />
          <Image
            src="/lumi-registro.png"
            alt="Lumi, la luciérnaga mascota de Lethics, con los brazos abiertos junto a una pila de libros invitándote a registrarte"
            width={753}
            height={541}
            priority
            className="hidden lg:block w-full max-w-[540px] h-auto object-contain"
          />
        </div>

        <div className="lg:col-span-6 w-full max-w-[520px] mx-auto space-y-5">
          <h1 className="type-h1 text-[#3E4B8F] text-center">Regístrate a Lethics</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {errorServidor && (
              <div
                role="alert"
                className="type-small rounded-2xl border border-[#C83E00] bg-red-50 px-4 py-3 font-medium text-[#C83E00]"
              >
                {errorServidor}
              </div>
            )}
            <div className="space-y-1">
              <label htmlFor="reg-nombre" className="type-label block text-[#1E1E1E]">
                Nombre
              </label>
              <input
                id="reg-nombre"
                type="text"
                autoComplete="name"
                placeholder="Ingrese su nombre completo"
                aria-invalid={Boolean(errors.nombreCompleto)}
                className={`type-body min-h-[50px] w-full rounded-full border bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959] ${
                  errors.nombreCompleto ? "border-[#C83E00]" : "border-[#767676]"
                }`}
                {...register("nombreCompleto")}
              />
              {errors.nombreCompleto && (
                <p role="alert" className="type-small pl-4 font-medium text-[#C83E00]">
                  {errors.nombreCompleto.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-correo" className="type-label block text-[#1E1E1E]">
                Correo electrónico
              </label>
              <input
                id="reg-correo"
                type="email"
                autoComplete="email"
                placeholder="Inserte su correo electrónico"
                aria-invalid={Boolean(errors.correo)}
                className={`type-body min-h-[50px] w-full rounded-full border bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959] ${
                  errors.correo ? "border-[#C83E00]" : "border-[#767676]"
                }`}
                {...register("correo")}
              />
              {errors.correo && (
                <p role="alert" className="type-small pl-4 font-medium text-[#C83E00]">
                  {errors.correo.message}
                </p>
              )}
            </div>

            <CampoFechaNacimiento
              register={register}
              setValue={setValue}
              errors={errors}
              disabled={cargando}
            />

            <div className="space-y-1">
              <label htmlFor="reg-pass" className="type-label block text-[#1E1E1E]">
                Contraseña
              </label>
              <input
                id="reg-pass"
                type="password"
                autoComplete="new-password"
                placeholder="Ingrese su contraseña"
                aria-invalid={Boolean(errors.contrasena)}
                className={`type-body min-h-[50px] w-full rounded-full border bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959] ${
                  errors.contrasena ? "border-[#C83E00]" : "border-[#767676]"
                }`}
                {...register("contrasena")}
              />
              <IndicadorRequisitosContrasena
                contrasena={contrasenaActual}
                confirmarContrasena={confirmarContrasenaActual}
                mostrarConfirmacion
              />
              {errors.contrasena && (
                <p role="alert" className="type-small pl-4 font-medium text-[#C83E00]">
                  {errors.contrasena.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-confirm" className="type-label block text-[#1E1E1E]">
                Confirme su contraseña
              </label>
              <input
                id="reg-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Ingrese su contraseña"
                aria-invalid={Boolean(errors.confirmarContrasena)}
                className={`type-body min-h-[50px] w-full rounded-full border bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959] ${
                  errors.confirmarContrasena ? "border-[#C83E00]" : "border-[#767676]"
                }`}
                {...register("confirmarContrasena")}
              />
              {errors.confirmarContrasena && (
                <p role="alert" className="type-small pl-4 font-medium text-[#C83E00]">
                  {errors.confirmarContrasena.message}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Pending isPending={cargando}>
                <button
                  type="submit"
                  className="type-btn flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors data-[pending]:opacity-65 data-[pending]:cursor-wait cursor-pointer"
                >
                  {cargando ? "Creando cuenta..." : "Comenzar"}
                </button>
              </Pending>
            </div>

            <div className="text-center space-y-1 pt-1">
              <p className="type-body text-[#1E1E1E]">¿Ya tienes una cuenta?</p>
              <Link
                href="/login"
                className="type-btn inline-flex min-h-[44px] items-center text-[#3E4B8F] underline underline-offset-4 hover:opacity-80"
              >
                Ingresa aquí
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
