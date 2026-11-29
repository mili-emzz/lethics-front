import {
  obtenerAccessTokenVigente,
  refrescarAccessTokenSingleFlight,
  limpiarSesionMemoria
} from "./tokenManager";

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, mensajeUsuario: string) {
    super(mensajeUsuario);
    this.name = "ApiError";
    this.status = status;
  }
}

interface OpcionesPeticionApi {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  requiereAuth?: boolean;
  timeoutMs?: number;
}

const MENSAJES_POR_ESTADO: Record<number, string> = {
  400: "Revisa los datos enviados; hay un campo inválido o incompleto.",
  401: "Tu sesión expiró o las credenciales no son válidas. Inicia sesión nuevamente.",
  403: "No tienes acceso a este recurso todavía o alcanzaste el límite permitido.",
  404: "El recurso solicitado no está disponible en este momento.",
  409: "La operación entró en conflicto con el estado actual. Actualiza e inténtalo de nuevo.",
  413: "El archivo adjunto supera el tamaño máximo permitido de 10 MB.",
  415: "El formato de envío no es compatible con el servidor.",
  429: "Realizaste demasiados intentos seguidos. Espera un momento antes de volver a intentarlo.",
  503: "El servicio no se encuentra disponible temporalmente. Intenta nuevamente en unos momentos."
};

function extraerMensajeSeguro(status: number, payload: unknown): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const raw = (payload as { message?: unknown }).message;
    const texto = Array.isArray(raw)
      ? raw.filter((item): item is string => typeof item === "string").join(" ")
      : typeof raw === "string"
      ? raw
      : "";

    const limpio = texto.trim();
    const pareceTecnico =
      limpio.includes("Exception") ||
      limpio.includes("Mongo") ||
      limpio.includes("ECONN") ||
      limpio.includes("stack") ||
      limpio.toLowerCase() === "internal server error" ||
      limpio.toLowerCase() === "error interno del servidor" ||
      limpio.toLowerCase() === "bad request" ||
      limpio.toLowerCase() === "unauthorized" ||
      limpio.toLowerCase() === "forbidden";

    if (limpio.length > 0 && limpio.length <= 240 && !pareceTecnico) {
      return limpio;
    }
  }

  return (
    MENSAJES_POR_ESTADO[status] ||
    "Ocurrió un inconveniente al comunicarnos con el servidor. Inténtalo de nuevo."
  );
}

async function realizarFetchConTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        503,
        "El servidor tardó demasiado en responder. Revisa tu conexión e inténtalo de nuevo."
      );
    }
    throw new ApiError(
      0,
      "No fue posible conectar con el servidor de Lethics. Verifica que el backend esté activo."
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function apiRequest<T>(
  ruta: string,
  opciones: OpcionesPeticionApi = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    requiereAuth = true,
    timeoutMs = 15_000
  } = opciones;

  const url = ruta.startsWith("/api/v1") ? ruta : `/api/v1${ruta.startsWith("/") ? ruta : `/${ruta}`}`;

  let token: string | null = null;
  if (requiereAuth) {
    token = obtenerAccessTokenVigente() || (await refrescarAccessTokenSingleFlight(false));
    if (!token) {
      throw new ApiError(401, MENSAJES_POR_ESTADO[401]);
    }
  }

  const construirInit = (bearer: string | null): RequestInit => {
    const headers: Record<string, string> = {
      Accept: "application/json"
    };

    if (bearer) {
      headers.Authorization = `Bearer ${bearer}`;
    }

    const esFormData = typeof FormData !== "undefined" && body instanceof FormData;
    let cuerpoSerializado: BodyInit | undefined;

    if (esFormData) {
      cuerpoSerializado = body;
    } else if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      cuerpoSerializado = JSON.stringify(body);
    }

    return {
      method,
      credentials: "include",
      cache: "no-store",
      headers,
      body: cuerpoSerializado
    };
  };

  let respuesta = await realizarFetchConTimeout(url, construirInit(token), timeoutMs);

  if (respuesta.status === 401 && requiereAuth) {
    const nuevoToken = await refrescarAccessTokenSingleFlight(true);
    if (nuevoToken) {
      respuesta = await realizarFetchConTimeout(url, construirInit(nuevoToken), timeoutMs);
    } else {
      limpiarSesionMemoria(true);
    }
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  const contentType = respuesta.headers.get("content-type") || "";
  const esJson = contentType.includes("application/json");
  const datos = esJson ? await respuesta.json().catch(() => null) : null;

  if (!respuesta.ok) {
    throw new ApiError(respuesta.status, extraerMensajeSeguro(respuesta.status, datos));
  }

  return datos as T;
}

export async function apiDownloadBlob(
  ruta: string,
  timeoutMs = 20_000
): Promise<{ blob: Blob; nombreSugerido: string }> {
  const url = ruta.startsWith("/api/v1") ? ruta : `/api/v1${ruta.startsWith("/") ? ruta : `/${ruta}`}`;

  let token = obtenerAccessTokenVigente() || (await refrescarAccessTokenSingleFlight(false));
  if (!token) {
    throw new ApiError(401, MENSAJES_POR_ESTADO[401]);
  }

  const pedir = (bearer: string) =>
    realizarFetchConTimeout(
      url,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${bearer}`
        }
      },
      timeoutMs
    );

  let respuesta = await pedir(token);
  if (respuesta.status === 401) {
    token = await refrescarAccessTokenSingleFlight(true);
    if (!token) {
      limpiarSesionMemoria(true);
      throw new ApiError(401, MENSAJES_POR_ESTADO[401]);
    }
    respuesta = await pedir(token);
  }

  if (!respuesta.ok) {
    const datosError = await respuesta.json().catch(() => null);
    throw new ApiError(respuesta.status, extraerMensajeSeguro(respuesta.status, datosError));
  }

  const blob = await respuesta.blob();
  const disposition = respuesta.headers.get("content-disposition") || "";
  const coincidenciaNombre = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const extension = blob.type.includes("wordprocessingml") ? "docx" : "pdf";
  const nombreSugerido = coincidenciaNombre?.[1]
    ? decodeURIComponent(coincidenciaNombre[1])
    : `documento-proyecto.${extension}`;

  return { blob, nombreSugerido };
}
