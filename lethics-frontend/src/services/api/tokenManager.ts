import { LoginResponseDto } from "./dto";

/**
 * Gestor de token de acceso exclusivamente en memoria del cliente (Regla 04 y política de seguridad del backend).
 * Coordina rotación single-flight dentro de la pestaña y entre múltiples pestañas mediante Web Locks y BroadcastChannel,
 * evitando persistir JWT en localStorage/sessionStorage y previniendo revocación de familia por doble uso del refresh.
 */

interface MensajeSincronizacionAuth {
  tipo: "TOKEN_ACTUALIZADO" | "SESION_CERRADA";
  accessToken?: string;
  expiraEnMs?: number;
}

const CANAL_SYNC_NOMBRE = "lethics_auth_sync";
const LOCK_REFRESH_NOMBRE = "lethics_auth_refresh_single_flight";
const MARGEN_SEGURIDAD_MS = 15_000;

let accessTokenEnMemoria: string | null = null;
let expiraEnMs: number = 0;
let refreshEnCurso: Promise<string | null> | null = null;
let canalSync: BroadcastChannel | null = null;

function inicializarCanalSync(): void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
  if (canalSync) return;

  try {
    canalSync = new BroadcastChannel(CANAL_SYNC_NOMBRE);
    canalSync.onmessage = (evento: MessageEvent<MensajeSincronizacionAuth>) => {
      const datos = evento.data;
      if (!datos) return;

      if (datos.tipo === "TOKEN_ACTUALIZADO" && datos.accessToken && datos.expiraEnMs) {
        accessTokenEnMemoria = datos.accessToken;
        expiraEnMs = datos.expiraEnMs;
      } else if (datos.tipo === "SESION_CERRADA") {
        accessTokenEnMemoria = null;
        expiraEnMs = 0;
      }
    };
  } catch {
    canalSync = null;
  }
}

export function guardarAccessTokenMemoria(
  token: string,
  expiresInSegundos: number,
  notificarOtrasPestanas = true
): void {
  inicializarCanalSync();
  const nuevoExpiraMs = Date.now() + Math.max(expiresInSegundos * 1000 - MARGEN_SEGURIDAD_MS, 5_000);
  accessTokenEnMemoria = token;
  expiraEnMs = nuevoExpiraMs;

  if (notificarOtrasPestanas && canalSync) {
    try {
      canalSync.postMessage({
        tipo: "TOKEN_ACTUALIZADO",
        accessToken: token,
        expiraEnMs: nuevoExpiraMs
      } satisfies MensajeSincronizacionAuth);
    } catch {
      // Ignorar fallos de canal en contextos aislados
    }
  }
}

export function limpiarSesionMemoria(notificarOtrasPestanas = true): void {
  inicializarCanalSync();
  accessTokenEnMemoria = null;
  expiraEnMs = 0;

  if (notificarOtrasPestanas && canalSync) {
    try {
      canalSync.postMessage({
        tipo: "SESION_CERRADA"
      } satisfies MensajeSincronizacionAuth);
    } catch {
      // Ignorar
    }
  }
}

export function obtenerAccessTokenVigente(): string | null {
  if (!accessTokenEnMemoria) return null;
  if (Date.now() >= expiraEnMs) {
    accessTokenEnMemoria = null;
    expiraEnMs = 0;
    return null;
  }
  return accessTokenEnMemoria;
}

async function ejecutarPeticionRefresh(): Promise<string | null> {
  try {
    const respuesta = await fetch("/api/v1/auth/refresh", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: "{}"
    });

    if (!respuesta.ok) {
      limpiarSesionMemoria(false);
      return null;
    }

    const datos = (await respuesta.json()) as LoginResponseDto;
    if (!datos?.accessToken) {
      limpiarSesionMemoria(false);
      return null;
    }

    guardarAccessTokenMemoria(datos.accessToken, datos.expiresIn || 900, true);
    return datos.accessToken;
  } catch {
    return null;
  }
}

/**
 * Renueva el accessToken usando la cookie HttpOnly lethics_refresh bajo coordinación single-flight.
 */
export async function refrescarAccessTokenSingleFlight(forzar = false): Promise<string | null> {
  if (typeof window === "undefined") return null;
  inicializarCanalSync();

  if (!forzar) {
    const vigente = obtenerAccessTokenVigente();
    if (vigente) return vigente;
  }

  if (refreshEnCurso) {
    return refreshEnCurso;
  }

  const tareaRefresh = (async (): Promise<string | null> => {
    const ejecutarConVerificacion = async (): Promise<string | null> => {
      // Pausa breve para recibir cualquier actualización emitida por otra pestaña que acaba de liberar el lock
      await new Promise((resolve) => setTimeout(resolve, 25));
      if (!forzar) {
        const tokenReciente = obtenerAccessTokenVigente();
        if (tokenReciente) return tokenReciente;
      }
      return ejecutarPeticionRefresh();
    };

    if (typeof navigator !== "undefined" && navigator.locks?.request) {
      return navigator.locks.request(LOCK_REFRESH_NOMBRE, ejecutarConVerificacion);
    }
    return ejecutarConVerificacion();
  })();

  refreshEnCurso = tareaRefresh;

  try {
    return await tareaRefresh;
  } finally {
    refreshEnCurso = null;
  }
}
