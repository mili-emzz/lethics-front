import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatearTiempoRestante(segundos: number): string {
  const mins = Math.floor(segundos / 60);
  const secs = segundos % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function formatearFechaCorta(fechaIso: string): string {
  try {
    const fecha = new Date(fechaIso);
    return fecha.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  } catch {
    return fechaIso;
  }
}

/**
 * Sanitiza y normaliza cualquier texto proveniente de modelos de IA antes de renderizarlo (Regla 02 y Regla 04).
 * Elimina bloques de script/style, etiquetas HTML, caracteres de control y esquemas peligrosos.
 */
export function sanitizarTextoIA(textoCrudo: string | null | undefined): string {
  if (!textoCrudo) return "";

  return textoCrudo
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Genera un identificador único de solicitud (idempotencia en intentos y entregas).
 */
export function generarSolicitudId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sol_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}
