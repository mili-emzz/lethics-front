"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { usePending } from "./pending";

export interface BotonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "pill" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  cargando?: boolean;
}

export const Boton = React.forwardRef<HTMLButtonElement, BotonProps>(
  ({ className, variant = "primary", size = "md", cargando, children, disabled, id, ...props }, ref) => {
    const { pendingProps, isPending } = usePending<HTMLButtonElement>({
      id,
      isPending: Boolean(cargando),
      disabled: Boolean(disabled)
    });

    const baseEstilos =
      "type-btn inline-flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed data-[pending]:opacity-65 data-[pending]:cursor-wait select-none active:scale-[0.98]";

    const variantes = {
      primary: "bg-[#3E4B8F] hover:bg-[#323D75] text-white rounded-full shadow-sm",
      secondary:
        "bg-white border-2 border-[#3E4B8F] text-[#3E4B8F] hover:bg-[#EAEAF1] rounded-full",
      pill: "bg-[#FFECC2] hover:bg-[#FFDE97] text-[#8A5300] rounded-full border border-[#FFDE97]",
      ghost: "bg-transparent text-[#3E4B8F] hover:bg-[#EAEAF1]/50 rounded-full",
      danger: "bg-[#C83E00] hover:bg-[#a63400] text-white rounded-full shadow-sm"
    };

    const tamanos = {
      sm: "px-4 py-1.5 text-sm min-h-[44px]",
      md: "px-6 py-2.5 min-h-[48px]",
      lg: "px-8 py-3 min-h-[52px]"
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(baseEstilos, variantes[variant], tamanos[size], className)}
        {...props}
        {...pendingProps}
      >
        {isPending ? (
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
            <span>Cargando...</span>
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Boton.displayName = "Boton";
