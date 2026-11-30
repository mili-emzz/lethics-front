"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegistroCompletoSchema, RegistroCompletoFormData } from "@/lib/validations";
import { authService, esModoMock } from "@/services";
import { LethicsLogo } from "@/components/layout/LethicsLogo";
import { Pending } from "@/components/ui/pending";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function RegistroPage() {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [fechaNacimiento, setFechaNacimiento] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegistroCompletoFormData>({
    resolver: zodResolver(RegistroCompletoSchema),
    defaultValues: {
      nombreCompleto: "",
      correo: "",
      contrasena: "",
      confirmarContrasena: "",
      rol: "estudiante"
    }
  });

  const onSubmit = async (data: RegistroCompletoFormData) => {
    setCargando(true);
    setErrorServidor(null);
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

  const handleGoogleRegistro = () => {
    if (!esModoMock) {
      toast.info(
        "El registro con Google aún no está habilitado. Completa el formulario con tu correo electrónico."
      );
      return;
    }
    router.push("/dashboard");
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
            alt="Lumi invitándote a crear tu cuenta en Lethics"
            width={753}
            height={541}
            priority
            className="hidden lg:block w-full max-w-[540px] h-auto object-contain"
          />
        </div>

        <div className="lg:col-span-6 w-full max-w-[520px] mx-auto space-y-5">
          <h1 className="type-h1 text-[#3E4B8F] text-center">Regístrate a Lethics</h1>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleRegistro}
              className="type-btn flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full border border-[#767676] bg-white px-6 text-[#3D3D3D] hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-[#767676] text-xs font-bold text-[#3E4B8F]"
              >
                G
              </span>
              <span>Regístrate con Google</span>
            </button>

            <div className="flex items-center gap-4">
              <div className="h-[1px] flex-1 bg-[#B2B2B2]" />
              <span className="type-small font-semibold text-[#595959]">O</span>
              <div className="h-[1px] flex-1 bg-[#B2B2B2]" />
            </div>
          </div>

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
                className="type-body min-h-[50px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
                {...register("nombreCompleto")}
              />
              {errors.nombreCompleto && (
                <p className="type-small pl-4 font-medium text-[#C83E00]">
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
                className="type-body min-h-[50px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
                {...register("correo")}
              />
              {errors.correo && (
                <p className="type-small pl-4 font-medium text-[#C83E00]">
                  {errors.correo.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-fecha" className="type-label block text-[#1E1E1E]">
                Fecha de nacimiento
              </label>
              <input
                id="reg-fecha"
                type="text"
                value={fechaNacimiento}
                onChange={(e) => setFechaNacimiento(e.target.value)}
                placeholder="DD / MM / AAAA"
                className="type-body min-h-[50px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-pass" className="type-label block text-[#1E1E1E]">
                Contraseña
              </label>
              <input
                id="reg-pass"
                type="password"
                autoComplete="new-password"
                placeholder="Ingrese su contraseña"
                className="type-body min-h-[50px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
                {...register("contrasena")}
              />
              {errors.contrasena && (
                <p className="type-small pl-4 font-medium text-[#C83E00]">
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
                className="type-body min-h-[50px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
                {...register("confirmarContrasena")}
              />
              {errors.confirmarContrasena && (
                <p className="type-small pl-4 font-medium text-[#C83E00]">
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
