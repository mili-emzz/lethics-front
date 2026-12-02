"use client";

import React from "react";
import { CheckCircle2, Circle } from "lucide-react";

interface IndicadorRequisitosContrasenaProps {
  contrasena: string;
  confirmarContrasena?: string;
  mostrarConfirmacion?: boolean;
}

interface ReglaContrasena {
  id: string;
  etiqueta: string;
  cumple: boolean;
}

/**
 * Muestra en tiempo real los requisitos de seguridad de la contraseña
 * mientras la persona usuaria escribe, sin esperar al envío del formulario.
 */
export function IndicadorRequisitosContrasena({
  contrasena,
  confirmarContrasena = "",
  mostrarConfirmacion = false
}: IndicadorRequisitosContrasenaProps) {
  const reglas: ReglaContrasena[] = [
    {
      id: "longitud",
      etiqueta: "Al menos 8 caracteres",
      cumple: contrasena.length >= 8
    },
    {
      id: "mayuscula",
      etiqueta: "Al menos una letra mayúscula",
      cumple: /[A-Z]/.test(contrasena)
    },
    {
      id: "numero",
      etiqueta: "Al menos un número",
      cumple: /[0-9]/.test(contrasena)
    }
  ];

  if (mostrarConfirmacion && confirmarContrasena.length > 0) {
    reglas.push({
      id: "coincide",
      etiqueta:
        contrasena === confirmarContrasena
          ? "Las contraseñas coinciden"
          : "Las contraseñas no coinciden",
      cumple: contrasena.length > 0 && contrasena === confirmarContrasena
    });
  }

  return (
    <ul
      aria-label="Requisitos de la contraseña"
      aria-live="polite"
      className="space-y-1 pl-3 pt-1"
    >
      {reglas.map((regla) => {
        const esErrorCoincidencia =
          regla.id === "coincide" && !regla.cumple && confirmarContrasena.length > 0;

        return (
          <li
            key={regla.id}
            className={`type-small flex items-center gap-2 transition-colors ${
              regla.cumple
                ? "font-medium text-emerald-700"
                : esErrorCoincidencia
                ? "font-medium text-[#C83E00]"
                : "text-[#595959]"
            }`}
          >
            {regla.cumple ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <Circle
                className={`h-4 w-4 shrink-0 ${
                  esErrorCoincidencia ? "text-[#C83E00]" : "text-[#767676]"
                }`}
                aria-hidden="true"
              />
            )}
            <span>{regla.etiqueta}</span>
          </li>
        );
      })}
    </ul>
  );
}
