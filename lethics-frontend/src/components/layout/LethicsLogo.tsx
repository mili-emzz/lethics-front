import React from "react";
import Link from "next/link";
import Image from "next/image";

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
      className="inline-flex min-h-[44px] items-center gap-2.5 group select-none rounded-full pr-1"
    >
      <Image
        src="/logo-letics.png"
        alt="Logotipo circular de Lethics en tonos dorados y azul índigo"
        width={1024}
        height={1024}
        priority
        className={`${iconSizes[size]} shrink-0 rounded-full object-contain`}
      />
      <span
        className={`text-lethics-brand ${textSizes[size]} group-hover:opacity-90 transition-opacity`}
      >
        Lethics
      </span>
    </Link>
  );
}
