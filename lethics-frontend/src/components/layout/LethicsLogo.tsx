import React from "react";
import Link from "next/link";

interface LethicsLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
}

export function LethicsLogo({ href = "/", size = "md" }: LethicsLogoProps) {
  const iconSizes = {
    sm: "h-8 w-8",
    md: "h-10 w-10 md:h-11 md:w-11",
    lg: "h-12 w-12 md:h-14 md:w-14"
  };

  const textSizes = {
    sm: "text-xl md:text-2xl",
    md: "type-logo",
    lg: "text-3xl md:text-4xl font-extrabold leading-none tracking-tight"
  };

  return (
    <Link
      href={href}
      aria-label="Lethics, ir al inicio"
      className="inline-flex min-h-[44px] items-center gap-2.5 group select-none rounded-full pr-1"
    >
      {/* Espacio en blanco reservado para el isotipo (imagen de logo) */}
      <div
        aria-hidden="true"
        className={`${iconSizes[size]} shrink-0 rounded-full bg-white border border-dashed border-[#767676]`}
      />
      <span
        className={`text-lethics-brand ${textSizes[size]} group-hover:opacity-90 transition-opacity`}
      >
        Lethics
      </span>
    </Link>
  );
}
