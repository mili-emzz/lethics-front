"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, UserCircle2, Menu, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LethicsLogo } from "./LethicsLogo";

export interface NavbarProps {
  variant: "publica" | "plataforma";
}

const ENLACES_PUBLICOS = [
  { href: "/#inicio", label: "Inicio" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#contacto", label: "Contacto" }
];

const ENLACES_PLATAFORMA = [
  { href: "/dashboard", label: "Curso", matchPrefix: false },
  { href: "/historial", label: "Historial", matchPrefix: true },
  { href: "/proyecto-final", label: "Proyecto y Examen", matchPrefix: true },
  { href: "/manual", label: "Manual", matchPrefix: true }
];

export function Navbar({ variant }: NavbarProps) {
  const pathname = usePathname();
  const { progreso } = useApp();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const esPublica = variant === "publica";

  const estaActivo = (href: string, matchPrefix: boolean) => {
    if (href === "/proyecto-final") {
      return pathname.startsWith("/proyecto-final") || pathname.startsWith("/examen-final");
    }
    return matchPrefix ? pathname.startsWith(href) : pathname === href;
  };

  return (
    <header className="w-full px-4 pt-4 md:px-8 md:pt-6">
      {/* Enlace de salto para navegación por teclado (WCAG 2.4.1) */}
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#3E4B8F] focus:px-5 focus:py-3 type-nav text-white shadow-md"
      >
        Saltar al contenido principal
      </a>

      <div className="mx-auto flex min-h-16 md:min-h-[84px] py-2 max-w-[1601px] items-center justify-between gap-4 rounded-full border border-black/40 bg-white px-4 sm:px-6 md:px-10 shadow-[0_4px_4px_#FFEBC2]">
        <LethicsLogo href={esPublica ? "/" : "/dashboard"} size="md" />

        {esPublica ? (
          <>
            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-8"
            >
              {ENLACES_PUBLICOS.map((enlace) => (
                <a
                  key={enlace.href}
                  href={enlace.href}
                  className="type-nav inline-flex min-h-[44px] items-center px-2 text-[#3E4B8F] hover:text-[#323D75] hover:underline underline-offset-4 transition-colors"
                >
                  {enlace.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/login"
                className="type-nav inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3E4B8F] px-5 sm:px-7 text-white shadow-[0_3px_2px_rgba(0,0,0,0.2)] hover:bg-[#323D75] transition-colors whitespace-nowrap"
              >
                Iniciar sesión
              </Link>

              <button
                type="button"
                onClick={() => setMenuMovilAbierto((prev) => !prev)}
                aria-expanded={menuMovilAbierto}
                aria-controls="menu-movil-publico"
                aria-label={menuMovilAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
                className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full border border-[#D8D8D8] text-[#3E4B8F] hover:bg-[#F4F8FD] transition-colors cursor-pointer"
              >
                {menuMovilAbierto ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </>
        ) : (
          <>
            <nav
              aria-label="Navegación principal"
              className="hidden lg:flex items-center gap-7"
            >
              {ENLACES_PLATAFORMA.map((enlace) => {
                const activo = estaActivo(enlace.href, enlace.matchPrefix);
                return (
                  <Link
                    key={enlace.href}
                    href={enlace.href}
                    aria-current={activo ? "page" : undefined}
                    className={`type-nav inline-flex min-h-[44px] items-center rounded-full px-3 transition-colors ${
                      activo
                        ? "bg-[#F4F8FD] text-[#3E4B8F] underline underline-offset-4"
                        : "text-[#3E4B8F] hover:bg-[#FFF5EC] hover:text-[#323D75]"
                    }`}
                  >
                    {enlace.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 sm:gap-5">
              {/* Racha diaria con contraste WCAG AA (#8A5300 sobre #FFEBC2) */}
              <div
                className="type-nav inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FFEBC2] px-4 text-[#8A5300] select-none"
                aria-label={`Racha activa de ${progreso.rachaDias} días`}
                title={`Racha activa: ${progreso.rachaDias} días`}
              >
                <span>{progreso.rachaDias}</span>
                <Flame
                  className="h-5 w-5 text-[#C87A00] fill-[#FFB006]"
                  aria-hidden="true"
                />
              </div>

              <Link
                href="/perfil"
                aria-label="Editar perfil"
                aria-current={pathname === "/perfil" ? "page" : undefined}
                title="Editar perfil"
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                  pathname === "/perfil"
                    ? "bg-[#FFEBC2] text-[#8A5300]"
                    : "text-[#8A5300] hover:bg-[#FFF5EC]"
                }`}
              >
                <UserCircle2 className="h-7 w-7 stroke-[2]" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Menú móvil desplegable para la variante pública */}
      {esPublica && menuMovilAbierto && (
        <nav
          id="menu-movil-publico"
          aria-label="Navegación móvil"
          className="mx-auto mt-3 max-w-[1601px] rounded-[24px] border border-black/30 bg-white p-4 shadow-md md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {ENLACES_PUBLICOS.map((enlace) => (
              <li key={enlace.href}>
                <a
                  href={enlace.href}
                  onClick={() => setMenuMovilAbierto(false)}
                  className="type-nav flex min-h-[44px] w-full items-center rounded-xl px-4 text-[#3E4B8F] hover:bg-[#F4F8FD] transition-colors"
                >
                  {enlace.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
