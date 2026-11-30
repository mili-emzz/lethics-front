"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginSchema, LoginFormData } from "@/lib/validations";
import { useApp } from "@/context/AppContext";
import { esModoMock } from "@/services";
import { LethicsLogo } from "@/components/layout/LethicsLogo";
import { Pending } from "@/components/ui/pending";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

function ContenidoLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const correoInicial = searchParams.get("correo") || (esModoMock ? "alex.rivas@lethics.edu" : "");

  const { iniciarSesionUsuario } = useApp();
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      correo: correoInicial,
      contrasena: esModoMock ? "Password123" : ""
    }
  });

  const onSubmit = async (data: LoginFormData) => {
    setCargando(true);
    setErrorServidor(null);
    try {
      await iniciarSesionUsuario(data.correo, data.contrasena);
      toast.success("¡Bienvenido de vuelta a Lethics!");
      router.push("/dashboard");
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : "Error al iniciar sesión.";
      setErrorServidor(mensaje);
      toast.error(mensaje);
    } finally {
      setCargando(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!esModoMock) {
      toast.info(
        "El inicio de sesión con Google aún no está habilitado. Ingresa con tu correo y contraseña."
      );
      return;
    }
    setCargando(true);
    try {
      await iniciarSesionUsuario("alex.rivas@lethics.edu", "Password123");
      toast.success("Sesión iniciada con Google.");
      router.push("/dashboard");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main
      id="contenido-principal"
      className="mx-auto w-full max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-16 pt-10 lg:pt-0"
    >
      <div className="lg:col-span-6 flex flex-col items-center justify-center gap-10">
        <LethicsLogo href="/" size="lg" />
        <Image
          src="/lumi-login.png"
          alt="Lumi dándote la bienvenida al inicio de sesión"
          width={742}
          height={534}
          priority
          className="hidden lg:block w-full max-w-[540px] h-auto object-contain"
        />
      </div>

      <div className="lg:col-span-6 w-full max-w-[520px] mx-auto space-y-7">
        <h1 className="type-h1 text-[#3E4B8F] text-center">Inicia sesión</h1>

        <div className="space-y-4">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={cargando}
            className="type-btn flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full border border-[#767676] bg-white px-6 text-[#3D3D3D] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-[#767676] text-xs font-bold text-[#3E4B8F]"
            >
              G
            </span>
            <span>Ingresa con Google</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="h-[1px] flex-1 bg-[#B2B2B2]" />
            <span className="type-small font-semibold text-[#595959]">O</span>
            <div className="h-[1px] flex-1 bg-[#B2B2B2]" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {errorServidor && (
            <div
              role="alert"
              className="type-small rounded-2xl border border-[#C83E00] bg-red-50 px-4 py-3 font-medium text-[#C83E00]"
            >
              {errorServidor}
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="login-correo" className="type-label block text-[#1E1E1E]">
              Correo electrónico
            </label>
            <input
              id="login-correo"
              type="email"
              autoComplete="email"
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

          <div className="space-y-2">
            <label htmlFor="login-password" className="type-label block text-[#1E1E1E]">
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Ingrese su contraseña"
              className="type-body min-h-[52px] w-full rounded-full border border-[#767676] bg-white px-6 text-[#1E1E1E] placeholder:text-[#595959]"
              {...register("contrasena")}
            />
            {errors.contrasena && (
              <p className="type-small pl-4 font-medium text-[#C83E00]">
                {errors.contrasena.message}
              </p>
            )}
            <div className="pt-1">
              <Link
                href="/recuperar-contrasena"
                className="type-small inline-flex min-h-[44px] items-center font-semibold text-[#3E4B8F] underline underline-offset-4 hover:opacity-80"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </div>

          <Pending isPending={cargando}>
            <button
              type="submit"
              className="type-btn flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#3E4B8F] text-white hover:bg-[#323D75] transition-colors data-[pending]:opacity-65 data-[pending]:cursor-wait cursor-pointer"
            >
              {cargando ? "Cargando..." : "Comenzar"}
            </button>
          </Pending>

          <div className="text-center space-y-1 pt-2">
            <p className="type-body text-[#1E1E1E]">¿Aún no tienes cuenta?</p>
            <Link
              href="/registro"
              className="type-btn inline-flex min-h-[44px] items-center text-[#3E4B8F] underline underline-offset-4 hover:opacity-80"
            >
              Regístrate aquí
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <div className="relative min-h-screen bg-[#FFF5EC] px-4 py-8 md:px-10 flex items-center justify-center">
      <Link
        href="/"
        aria-label="Volver al inicio"
        className="fixed left-5 top-5 md:left-7 md:top-7 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#3E4B8F] text-white shadow-[4px_4px_2px_rgba(0,0,0,0.25)] hover:bg-[#323D75] transition-colors"
      >
        <ArrowLeft className="h-6 w-6" aria-hidden="true" />
      </Link>
      <Suspense
        fallback={
          <div
            role="status"
            aria-label="Cargando inicio de sesión"
            className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
          />
        }
      >
        <ContenidoLogin />
      </Suspense>
    </div>
  );
}
