import {
  Usuario,
  Modulo,
  EstadoModulo,
  LeccionResumen,
  LeccionDetalle,
  Flashcard,
  SimuladorCaso,
  SimuladorRespuesta,
  SimuladorRetroalimentacion,
  Cuestionario,
  IntentoCuestionario,
  InstruccionesProyecto,
  ProyectoEntregaInput,
  ProyectoEntrega,
  ExamenFinal,
  IntentoExamenFinal,
  ProgresoGlobal,
  RolUsuario
} from "@/types";
import {
  IAuthService,
  IModulosService,
  ICierreService,
  IProgresoService,
  IIASimuladorService,
  FiltrosHistorialEvaluaciones,
  ResultadoCompletarLeccion
} from "@/services/contracts";
import {
  MINUTOS_EXPIRACION_VERIFICACION,
  UMBRAL_CALIFICACION_APROBATORIA
} from "@/lib/rules";
import { HOSTS_EVIDENCIA_PERMITIDOS, MAX_FILE_SIZE } from "@/lib/validations";
import { generarSolicitudId, sanitizarTextoIA } from "@/lib/utils";
import {
  AuthMessageDto,
  LoginResponseDto,
  UserMeResponseDto,
  CourseListResponseDto,
  CourseDetailResponseDto,
  ModuleListResponseDto,
  CourseProgressResponseDto,
  LessonListResponseDto,
  LessonDetailResponseDto,
  ModuleProgressResponseDto,
  FlashcardDeckResponseDto,
  SimulatorListResponseDto,
  SimulatorAnswerResponseDto,
  SimulatorAnswerHistoryResponseDto,
  FeedbackResponseDto,
  EvaluationListResponseDto,
  AttemptResponseDto,
  AttemptHistoryResponseDto,
  ProjectInstructionsResponseDto,
  ProjectSubmissionResponseDto,
  ProjectSubmissionHistoryResponseDto
} from "./dto";
import { ApiError, apiRequest, apiDownloadBlob } from "./httpClient";
import {
  guardarAccessTokenMemoria,
  limpiarSesionMemoria,
  obtenerAccessTokenVigente,
  refrescarAccessTokenSingleFlight
} from "./tokenManager";

const METADATOS_MODULO_POR_ORDEN: Record<
  number,
  { descripcion: string; objetivos: string[]; duracionHoras: number }
> = {
  1: {
    descripcion:
      "Bases filosóficas, responsabilidad profesional e impacto social de los sistemas de software.",
    objetivos: [
      "Comprender la diferencia entre ética, moral y deontología tecnológica.",
      "Aplicar el principio de interés público en el diseño de software.",
      "Identificar riesgos socio-técnicos en decisiones cotidianas de ingeniería."
    ],
    duracionHoras: 4
  },
  2: {
    descripcion:
      "Principios deontológicos ACM/IEEE, calidad técnica, pruebas responsables y gestión de conflictos.",
    objetivos: [
      "Dominar los principios del código de ética ACM/IEEE para ingeniería de software.",
      "Gestionar presiones operativas sin comprometer la integridad técnica.",
      "Documentar y escalar riesgos críticos con sustento profesional."
    ],
    duracionHoras: 5
  },
  3: {
    descripcion:
      "Protección de datos personales, privacidad desde el diseño, consentimiento informado y seguridad.",
    objetivos: [
      "Implementar criterios de minimización de datos y Privacy by Design.",
      "Reconocer derechos ARCO y obligaciones legales en el manejo de información.",
      "Diseñar controles de protección y respuesta responsable ante incidentes."
    ],
    duracionHoras: 5
  },
  4: {
    descripcion:
      "Propiedad intelectual, derechos de autor, licencias de código abierto y cumplimiento legal.",
    objetivos: [
      "Distinguir entre licencias permisivas y copyleft en dependencias de software.",
      "Prevenir infracciones de propiedad intelectual en proyectos comerciales y abiertos.",
      "Gestionar atribuciones y obligaciones de distribución de código."
    ],
    duracionHoras: 4
  },
  5: {
    descripcion:
      "Ética en Inteligencia Artificial, mitigación de sesgos algorítmicos, transparencia y explicabilidad.",
    objetivos: [
      "Detectar sesgos históricos y de representación en sistemas automatizados.",
      "Incorporar supervisión humana significativa en decisiones de alto impacto.",
      "Evaluar la huella social y ambiental del desarrollo tecnológico moderno."
    ],
    duracionHoras: 6
  }
};

const PREFIJO_RESPALDO_LECCION = "lethics_respaldo_leccion_";

interface RespaldoLocalLeccion {
  puntoActual: number;
  pendienteSincronizar: boolean;
  actualizadoEn: number;
}

function leerRespaldoLeccion(leccionId: string): RespaldoLocalLeccion | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${PREFIJO_RESPALDO_LECCION}${leccionId}`);
    return raw ? (JSON.parse(raw) as RespaldoLocalLeccion) : null;
  } catch {
    return null;
  }
}

function escribirRespaldoLeccion(leccionId: string, datos: RespaldoLocalLeccion): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PREFIJO_RESPALDO_LECCION}${leccionId}`, JSON.stringify(datos));
  } catch {
    // Ignorar en entornos sin almacenamiento disponible
  }
}

let cursoPrincipalCache: CourseDetailResponseDto | null = null;
let cursoPromesaEnCurso: Promise<CourseDetailResponseDto> | null = null;

export function invalidarCacheCursoApi(): void {
  cursoPrincipalCache = null;
  cursoPromesaEnCurso = null;
}

async function resolverCursoPrincipal(): Promise<CourseDetailResponseDto> {
  if (cursoPrincipalCache) return cursoPrincipalCache;
  if (cursoPromesaEnCurso) return cursoPromesaEnCurso;

  cursoPromesaEnCurso = (async () => {
    const idConfigurado = process.env.NEXT_PUBLIC_CURSO_ID?.trim();
    let cursoId = idConfigurado || "";

    if (!cursoId) {
      const lista = await apiRequest<CourseListResponseDto>("/cursos?pagina=1&limite=20");
      if (!lista.items || lista.items.length === 0) {
        throw new ApiError(404, "Aún no hay cursos publicados disponibles para tu cuenta.");
      }
      cursoId = lista.items[0].id;
    }

    const detalle = await apiRequest<CourseDetailResponseDto>(`/cursos/${cursoId}`);
    cursoPrincipalCache = detalle;
    return detalle;
  })();

  try {
    return await cursoPromesaEnCurso;
  } finally {
    cursoPromesaEnCurso = null;
  }
}

function mapearUsuario(dto: UserMeResponseDto, rachaDias = 0, mejorRacha = 0): Usuario {
  const rolesValidos: RolUsuario[] = ["estudiante", "profesionista", "casual", "administrador"];
  const rolNormalizado: RolUsuario = rolesValidos.includes(dto.rol as RolUsuario)
    ? (dto.rol as RolUsuario)
    : "estudiante";

  return {
    id: dto.id,
    nombreCompleto: dto.nombre,
    correo: dto.correo,
    correoVerificado: true,
    rol: rolNormalizado,
    fechaRegistro: new Date().toISOString(),
    rachaDias,
    mejorRacha,
    ultimaConexion: new Date().toISOString()
  };
}

function mapearRetroalimentacionIA(dto: FeedbackResponseDto): SimuladorRetroalimentacion {
  const limpio = sanitizarTextoIA(dto.analisis);
  const lineas = limpio
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const viñetas = lineas
    .filter((l) => /^[-*•]/.test(l))
    .map((l) => l.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);

  const parrafos = lineas.filter((l) => !/^[-*•]/.test(l));

  return {
    analisisTexto: limpio,
    modelo: dto.modelo ?? null,
    generadoEn: dto.generadoEn ?? null,
    perspectivaEtica: parrafos[0] || limpio,
    puntosFuertes: viñetas,
    areasMejora: [],
    reflexionFinal: parrafos.slice(1).join("\n\n"),
    cumpleCriterios: true
  };
}

function mapearIntentoEvaluacion(
  dto: AttemptResponseDto,
  usuarioIdFallback: string
): IntentoCuestionario {
  const respuestasUsuario: Record<string, string> = {};
  dto.respuestas.forEach((r) => {
    respuestasUsuario[r.preguntaId] = r.opcionId;
  });

  return {
    id: dto.id,
    cuestionarioId: dto.evaluacionId,
    cursoId: dto.cursoId,
    moduloId: dto.moduloId ?? null,
    version: dto.version,
    solicitudId: dto.solicitudId,
    usuarioId: usuarioIdFallback,
    calificacion: dto.porcentaje,
    aprobado: dto.aprobado,
    respuestasUsuario,
    fecha: dto.fecha,
    totalPreguntas: dto.total,
    aciertos: dto.aciertos
  };
}

function mapearEntregaProyecto(dto: ProjectSubmissionResponseDto): ProyectoEntrega {
  const archivo = dto.evidencias.find((e) => e.tipo === "archivo");
  const enlaces = dto.evidencias
    .filter((e) => e.tipo === "enlace" && typeof e.url === "string")
    .map((e) => e.url as string);

  return {
    id: dto.id,
    cursoId: dto.cursoId,
    solicitudId: dto.solicitudId,
    estado: dto.estado,
    titulo: archivo?.nombre || "Documento de Proyecto Final",
    descripcion:
      "Entrega registrada y verificada estructuralmente en el repositorio privado del curso.",
    enlaceRepositorio: enlaces[0],
    enlaces,
    nombreArchivo: archivo?.nombre,
    mimeArchivo: archivo?.mime,
    tamanoArchivoBytes: archivo?.bytes,
    evidencias: dto.evidencias,
    fechaEntrega: dto.fechaEntrega,
    aprobado: true
  };
}

export class ApiAuthService implements IAuthService {
  async iniciarSesion(correo: string, contrasena: string): Promise<Usuario> {
    const login = await apiRequest<LoginResponseDto>("/auth/login", {
      method: "POST",
      requiereAuth: false,
      body: {
        correo: correo.trim(),
        ["contrase\u00f1a"]: contrasena
      }
    });

    guardarAccessTokenMemoria(login.accessToken, login.expiresIn || 900, true);
    invalidarCacheCursoApi();

    const me = await apiRequest<UserMeResponseDto>("/users/me");
    return mapearUsuario(me);
  }

  async registrarse(datos: {
    nombreCompleto: string;
    correo: string;
    contrasena: string;
    rol?: string;
  }): Promise<{ mensaje: string; tiempoExpiracionSegundos: number }> {
    const respuesta = await apiRequest<AuthMessageDto>("/auth/register", {
      method: "POST",
      requiereAuth: false,
      body: {
        nombre: datos.nombreCompleto.trim(),
        correo: datos.correo.trim(),
        ["contrase\u00f1a"]: datos.contrasena
      }
    });

    return {
      mensaje: respuesta?.message || "Solicitud recibida. Revisa tu correo electrónico.",
      tiempoExpiracionSegundos: MINUTOS_EXPIRACION_VERIFICACION * 60
    };
  }

  async verificarCodigoCorreo(correo: string, codigo: string): Promise<boolean> {
    await apiRequest<{ message: string }>("/auth/verify", {
      method: "POST",
      requiereAuth: false,
      body: {
        correo: correo.trim(),
        codigo: codigo.trim()
      }
    });
    return true;
  }

  async reenviarCodigoCorreo(correo: string): Promise<number> {
    await apiRequest<AuthMessageDto>("/auth/resend", {
      method: "POST",
      requiereAuth: false,
      body: {
        correo: correo.trim()
      }
    });
    return MINUTOS_EXPIRACION_VERIFICACION * 60;
  }

  async recuperarContrasena(correo: string): Promise<boolean> {
    await apiRequest<AuthMessageDto>("/auth/password/forgot", {
      method: "POST",
      requiereAuth: false,
      body: {
        correo: correo.trim()
      }
    });
    return true;
  }

  async restablecerContrasena(token: string, nuevaContrasena: string): Promise<boolean> {
    await apiRequest<AuthMessageDto>("/auth/password/reset", {
      method: "POST",
      requiereAuth: false,
      body: {
        token: token.trim(),
        ["nuevaContrase\u00f1a"]: nuevaContrasena
      }
    });
    limpiarSesionMemoria(true);
    invalidarCacheCursoApi();
    return true;
  }

  async obtenerUsuarioActual(): Promise<Usuario | null> {
    try {
      const token =
        obtenerAccessTokenVigente() || (await refrescarAccessTokenSingleFlight(false));
      if (!token) return null;

      const me = await apiRequest<UserMeResponseDto>("/users/me");
      return mapearUsuario(me);
    } catch {
      return null;
    }
  }

  async cerrarSesion(): Promise<void> {
    try {
      await apiRequest<void>("/auth/logout", {
        method: "POST",
        requiereAuth: false,
        body: {}
      });
    } catch {
      // Logout idempotente incluso si la red o la cookie ya expiraron
    } finally {
      limpiarSesionMemoria(true);
      invalidarCacheCursoApi();
    }
  }
}

export class ApiModulosService implements IModulosService {
  async obtenerLeccionesModulo(moduloId: string): Promise<LeccionResumen[]> {
    const [listaLecciones, progresoModulo] = await Promise.all([
      apiRequest<LessonListResponseDto>(`/modulos/${moduloId}/lecciones`),
      apiRequest<ModuleProgressResponseDto>(`/modulos/${moduloId}/progreso`).catch(() => null)
    ]);

    const mapaProgreso = new Map(
      (progresoModulo?.items || []).map((item) => [item.leccionId, item])
    );

    return [...listaLecciones.items]
      .sort((a, b) => a.orden - b.orden)
      .map((lec) => {
        const prog = mapaProgreso.get(lec.id);
        const respaldo = leerRespaldoLeccion(lec.id);
        const puntoServidor = prog?.puntoActual ?? null;
        const puntoEfectivo =
          prog?.estado !== "completada" &&
          respaldo &&
          (puntoServidor === null || respaldo.puntoActual > puntoServidor)
            ? respaldo.puntoActual
            : puntoServidor;

        return {
          id: lec.id,
          moduloId: listaLecciones.moduloId,
          cursoId: listaLecciones.cursoId,
          orden: lec.orden,
          titulo: lec.titulo,
          version: lec.version,
          estado: prog?.estado || "no_iniciada",
          puntoActual: puntoEfectivo,
          actualizadoEn: prog?.actualizadoEn ?? null,
          completadaEn: prog?.completadaEn ?? null
        };
      });
  }

  async obtenerLeccionDetalle(moduloId: string, leccionId: string): Promise<LeccionDetalle> {
    const [detalle, progresoModulo] = await Promise.all([
      apiRequest<LessonDetailResponseDto>(`/lecciones/${leccionId}`),
      apiRequest<ModuleProgressResponseDto>(`/modulos/${moduloId}/progreso`).catch(() => null)
    ]);

    const prog = progresoModulo?.items.find((i) => i.leccionId === leccionId);
    const respaldo = leerRespaldoLeccion(leccionId);
    let puntoActual = prog?.puntoActual ?? null;

    if (
      prog?.estado !== "completada" &&
      respaldo?.pendienteSincronizar &&
      (puntoActual === null || respaldo.puntoActual >= puntoActual)
    ) {
      puntoActual = respaldo.puntoActual;
      this.guardarProgresoLeccion(leccionId, respaldo.puntoActual).catch(() => undefined);
    }

    return {
      id: detalle.id,
      moduloId: detalle.moduloId,
      cursoId: detalle.cursoId,
      orden: detalle.orden,
      titulo: detalle.titulo,
      version: detalle.version,
      estado: prog?.estado || "no_iniciada",
      puntoActual,
      actualizadoEn: prog?.actualizadoEn ?? null,
      completadaEn: prog?.completadaEn ?? null,
      bloques: detalle.secciones
    };
  }

  async guardarProgresoLeccion(leccionId: string, puntoActual: number): Promise<void> {
    const puntoSeguro = Math.max(0, Math.min(19, Math.floor(puntoActual)));
    escribirRespaldoLeccion(leccionId, {
      puntoActual: puntoSeguro,
      pendienteSincronizar: true,
      actualizadoEn: Date.now()
    });

    await apiRequest(`/lecciones/${leccionId}/progreso`, {
      method: "PUT",
      body: { puntoActual: puntoSeguro }
    });

    escribirRespaldoLeccion(leccionId, {
      puntoActual: puntoSeguro,
      pendienteSincronizar: false,
      actualizadoEn: Date.now()
    });
  }

  async marcarLeccionCompletada(leccionId: string): Promise<ResultadoCompletarLeccion> {
    try {
      await apiRequest(`/lecciones/${leccionId}/completar`, {
        method: "POST"
      });
      return { completada: true };
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 409) {
        const msgLower = err.message.toLowerCase();
        const requiereActividad = msgLower.includes("cuestionario")
          ? "cuestionario"
          : "simulador";
        return {
          completada: false,
          requiereActividad,
          mensaje: err.message
        };
      }
      throw err;
    }
  }

  async obtenerFlashcardsModulo(moduloId: string): Promise<Flashcard[]> {
    const mazo = await apiRequest<FlashcardDeckResponseDto>(`/modulos/${moduloId}/flashcards`);
    return [...mazo.items]
      .sort((a, b) => a.orden - b.orden)
      .map((item) => ({
        id: item.id,
        moduloId: mazo.moduloId,
        orden: item.orden,
        pregunta: item.concepto,
        respuesta: item.definicion,
        categoria: `Tarjeta ${item.orden}`
      }));
  }

  async obtenerSimuladorModulo(moduloId: string): Promise<{
    caso: SimuladorCaso | null;
    ultimaRespuesta: SimuladorRespuesta | null;
  }> {
    const lista = await apiRequest<SimulatorListResponseDto>(`/modulos/${moduloId}/simuladores`);
    const item = lista.items[0];
    if (!item) {
      return { caso: null, ultimaRespuesta: null };
    }

    const caso: SimuladorCaso = {
      id: item.id,
      moduloId: lista.moduloId,
      titulo: item.titulo,
      contexto: item.contexto,
      dilema: item.consigna,
      version: item.version,
      modo: item.modo,
      rolesInvolucrados: [],
      preguntasGuia: []
    };

    const historial = await apiRequest<SimulatorAnswerHistoryResponseDto>(
      `/simuladores/${caso.id}/respuestas?pagina=1&limite=1`
    ).catch(() => null);

    const reciente = historial?.items?.[0];
    if (!reciente) {
      return { caso, ultimaRespuesta: null };
    }

    let retro: SimuladorRetroalimentacion | null = null;
    if (reciente.estadoIA === "evaluada" || item.modo === "ia_asistida") {
      const dtoRetro = await apiRequest<FeedbackResponseDto>(
        `/respuestas-simulador/${reciente.id}/retroalimentacion`
      ).catch(() => null);

      if (dtoRetro && dtoRetro.estado === "completada" && dtoRetro.analisis) {
        retro = mapearRetroalimentacionIA(dtoRetro);
      }
    }

    return {
      caso,
      ultimaRespuesta: {
        id: reciente.id,
        casoId: caso.id,
        moduloId: lista.moduloId,
        version: reciente.version,
        textoRespuesta: reciente.decision,
        fechaEnvio: reciente.fecha,
        estadoIA: reciente.estadoIA,
        retroalimentacionIA: retro
      }
    };
  }

  async solicitarRetroalimentacionSimulador(
    respuestaId: string
  ): Promise<SimuladorRetroalimentacion> {
    let dto = await apiRequest<FeedbackResponseDto>(
      `/respuestas-simulador/${respuestaId}/retroalimentacion`,
      {
        method: "POST",
        timeoutMs: 25_000
      }
    );

    let intentosPolling = 0;
    while (dto.estado === "procesando" && intentosPolling < 4) {
      intentosPolling += 1;
      await new Promise((resolve) => setTimeout(resolve, 1500));
      dto = await apiRequest<FeedbackResponseDto>(
        `/respuestas-simulador/${respuestaId}/retroalimentacion`,
        { timeoutMs: 15_000 }
      );
    }

    if (dto.estado === "error" || !dto.analisis) {
      throw new ApiError(
        503,
        "El servicio de retroalimentación de IA no está disponible en este momento. Tu respuesta quedó guardada y puedes reintentar el análisis."
      );
    }

    return mapearRetroalimentacionIA(dto);
  }

  async enviarRespuestaSimulador(
    moduloId: string,
    casoId: string,
    textoRespuesta: string,
    versionCaso = 1
  ): Promise<SimuladorRespuesta> {
    const creada = await apiRequest<SimulatorAnswerResponseDto>(
      `/simuladores/${casoId}/respuestas`,
      {
        method: "POST",
        body: {
          version: versionCaso,
          decision: textoRespuesta.trim()
        }
      }
    );

    try {
      const retro = await this.solicitarRetroalimentacionSimulador(creada.id);
      return {
        id: creada.id,
        casoId,
        moduloId,
        version: creada.version,
        textoRespuesta: creada.decision,
        fechaEnvio: creada.fecha,
        estadoIA: "evaluada",
        retroalimentacionIA: retro
      };
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 409 && err.message.toLowerCase().includes("no ofrece ia")) {
        const textoGuiado =
          "Tu postura ética quedó registrada satisfactoriamente para este caso guiado. Revisa los principios del módulo y continúa con el cuestionario.";
        return {
          id: creada.id,
          casoId,
          moduloId,
          version: creada.version,
          textoRespuesta: creada.decision,
          fechaEnvio: creada.fecha,
          estadoIA: "evaluada",
          retroalimentacionIA: {
            analisisTexto: textoGuiado,
            perspectivaEtica: textoGuiado,
            puntosFuertes: [],
            areasMejora: [],
            reflexionFinal: "",
            cumpleCriterios: true
          }
        };
      }

      const mensajeError =
        err instanceof Error
          ? err.message
          : "El servicio de IA no estuvo disponible. Tu respuesta fue guardada y puedes reintentar solicitar la retroalimentación.";

      return {
        id: creada.id,
        casoId,
        moduloId,
        version: creada.version,
        textoRespuesta: creada.decision,
        fechaEnvio: creada.fecha,
        estadoIA: "error_ia",
        retroalimentacionIA: null,
        errorIA: mensajeError
      };
    }
  }

  async obtenerCuestionarioModulo(moduloId: string): Promise<Cuestionario | null> {
    try {
      const lista = await apiRequest<EvaluationListResponseDto>(
        `/evaluaciones?moduloId=${encodeURIComponent(moduloId)}&tipo=cuestionario&pagina=1&limite=5`
      );
      const ev = lista.items[0];
      if (!ev) return null;

      return {
        id: ev.id,
        cursoId: ev.cursoId,
        moduloId: ev.moduloId || moduloId,
        version: ev.version,
        titulo: "Cuestionario de Evaluación del Módulo",
        descripcion: `Responde todas las preguntas. Requiere mínimo ${ev.minimoAprobatorio}% de aciertos para acreditar (RN-03).`,
        calificacionMinimaAprobatoria: ev.minimoAprobatorio || UMBRAL_CALIFICACION_APROBATORIA,
        preguntas: ev.preguntas.map((p) => ({
          id: p.id,
          cuestionarioId: ev.id,
          enunciado: p.texto,
          opciones: p.opciones.map((o) => ({ id: o.id, texto: o.texto }))
        }))
      };
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  }

  async registrarIntentoCuestionario(datos: {
    cuestionarioId: string;
    moduloId: string;
    version?: number;
    solicitudId?: string;
    usuarioId: string;
    respuestasUsuario: Record<string, string>;
  }): Promise<IntentoCuestionario> {
    const respuestas = Object.entries(datos.respuestasUsuario).map(([preguntaId, opcionId]) => ({
      preguntaId,
      opcionId
    }));

    const dto = await apiRequest<AttemptResponseDto>(
      `/evaluaciones/${datos.cuestionarioId}/intentos`,
      {
        method: "POST",
        body: {
          version: datos.version ?? 1,
          solicitudId: datos.solicitudId || generarSolicitudId(),
          respuestas
        }
      }
    );

    return mapearIntentoEvaluacion(dto, datos.usuarioId);
  }

  async obtenerHistorialIntentos(
    usuarioId: string,
    filtros?: FiltrosHistorialEvaluaciones
  ): Promise<IntentoCuestionario[]> {
    const curso = await resolverCursoPrincipal();
    const params = new URLSearchParams({
      pagina: "1",
      limite: "50",
      cursoId: curso.id,
      orden: filtros?.orden || "fecha_desc"
    });
    if (filtros?.moduloId && filtros.moduloId !== "todos") {
      params.set("moduloId", filtros.moduloId);
    }

    const historial = await apiRequest<AttemptHistoryResponseDto>(
      `/intentos-evaluacion?${params.toString()}`
    );

    return historial.items.map((item) => mapearIntentoEvaluacion(item, usuarioId));
  }

  async obtenerTodos(): Promise<Modulo[]> {
    const token =
      obtenerAccessTokenVigente() || (await refrescarAccessTokenSingleFlight(false));
    if (!token) return [];

    const curso = await resolverCursoPrincipal();
    const [listaModulos, progresoCurso, historialIntentos] = await Promise.all([
      apiRequest<ModuleListResponseDto>(`/cursos/${curso.id}/modulos`),
      apiRequest<CourseProgressResponseDto>(`/cursos/${curso.id}/progreso`),
      apiRequest<AttemptHistoryResponseDto>(
        `/intentos-evaluacion?cursoId=${encodeURIComponent(curso.id)}&pagina=1&limite=50`
      ).catch(() => ({ items: [], pagina: 1, limite: 50, hayMas: false }))
    ]);

    const mapaProgresoMod = new Map(
      progresoCurso.modulos.map((m) => [m.moduloId, m])
    );

    const mejorPorModulo = new Map<string, number>();
    historialIntentos.items.forEach((intento) => {
      if (!intento.moduloId) return;
      const previo = mejorPorModulo.get(intento.moduloId) ?? 0;
      if (intento.porcentaje > previo) {
        mejorPorModulo.set(intento.moduloId, intento.porcentaje);
      }
    });

    const modulosOrdenados = [...listaModulos.items].sort((a, b) => a.orden - b.orden);

    const modulosCompletos = await Promise.all(
      modulosOrdenados.map(async (item): Promise<Modulo> => {
        const prog = mapaProgresoMod.get(item.id);
        const meta = METADATOS_MODULO_POR_ORDEN[item.orden] || {
          descripcion: "Contenido teórico-práctico sobre ética y normativa en ingeniería de software.",
          objetivos: ["Analizar y aplicar principios éticos en escenarios reales de desarrollo."],
          duracionHoras: 4
        };

        const disponible = item.disponible && prog?.estado !== "bloqueado";
        let estado: EstadoModulo = "bloqueado";
        if (prog?.estado === "completado") {
          estado = "completado";
        } else if (disponible) {
          const tieneAvance =
            (prog?.leccionesCompletadas || 0) > 0 || Boolean(prog?.simulador) || Boolean(prog?.aprobado);
          estado = tieneAvance ? "en_progreso" : "pendiente";
        }

        let leccionesResumen: LeccionResumen[] = [];
        let flashcards: Flashcard[] = [];
        let tituloSimulador = "Caso práctico de decisión ética";
        let idSimulador = "";

        if (disponible) {
          const [lecRes, flashRes, simRes] = await Promise.all([
            this.obtenerLeccionesModulo(item.id).catch(() => []),
            this.obtenerFlashcardsModulo(item.id).catch(() => []),
            apiRequest<SimulatorListResponseDto>(`/modulos/${item.id}/simuladores`).catch(() => null)
          ]);
          leccionesResumen = lecRes;
          flashcards = flashRes;
          if (simRes?.items?.[0]) {
            tituloSimulador = simRes.items[0].titulo;
            idSimulador = simRes.items[0].id;
          }
        }

        const leccionesCompletadasCount =
          prog?.leccionesCompletadas ??
          leccionesResumen.filter((l) => l.estado === "completada").length;
        const totalLeccionesCount = leccionesResumen.length > 0 ? leccionesResumen.length : 10;
        const primeraPendiente =
          leccionesResumen.find((l) => l.estado !== "completada") || leccionesResumen[0];

        return {
          id: item.id,
          cursoId: curso.id,
          numero: item.orden,
          titulo: item.titulo,
          descripcion: meta.descripcion,
          objetivos: meta.objetivos,
          planEstudio: leccionesResumen.map((l) => `${l.orden}. ${l.titulo}`),
          duracionHoras: meta.duracionHoras,
          estado,
          disponible,
          leccionesResumen,
          leccionesCompletadasCount,
          totalLeccionesCount,
          leccion: {
            id: primeraPendiente?.id || `leccion_${item.id}`,
            moduloId: item.id,
            titulo:
              primeraPendiente?.titulo ||
              `${leccionesCompletadasCount} de ${totalLeccionesCount} lecciones completadas`,
            descripcion: meta.descripcion,
            duracionEstimadaMinutos: 25,
            secciones: [],
            completada: leccionesCompletadasCount >= totalLeccionesCount
          },
          flashcards,
          simulador: {
            id: idSimulador,
            moduloId: item.id,
            titulo: tituloSimulador,
            dilema: "",
            contexto: "",
            rolesInvolucrados: [],
            preguntasGuia: []
          },
          cuestionario: {
            id: "",
            cursoId: curso.id,
            moduloId: item.id,
            titulo: `Cuestionario del Módulo ${item.orden}`,
            descripcion: "Evaluación teórica de opción múltiple.",
            preguntas: [],
            calificacionMinimaAprobatoria: UMBRAL_CALIFICACION_APROBATORIA
          },
          simuladorCompletado: Boolean(prog?.simulador),
          cuestionarioAprobado: Boolean(prog?.aprobado),
          mejorCalificacionCuestionario: mejorPorModulo.get(item.id)
        };
      })
    );

    return modulosCompletos;
  }

  async obtenerPorId(moduloId: string): Promise<Modulo | null> {
    const todos = await this.obtenerTodos();
    return todos.find((m) => m.id === moduloId) || null;
  }
}

export class ApiCierreService implements ICierreService {
  async obtenerInstruccionesProyecto(): Promise<InstruccionesProyecto> {
    const curso = await resolverCursoPrincipal();
    try {
      const dto = await apiRequest<ProjectInstructionsResponseDto>(`/cursos/${curso.id}/proyecto`);
      return {
        cursoId: dto.cursoId,
        instrucciones: dto.instrucciones || curso.proyectoFinal.instrucciones,
        requisitos: curso.proyectoFinal.requisitos,
        politica: dto.politica
      };
    } catch {
      return {
        cursoId: curso.id,
        instrucciones: curso.proyectoFinal.instrucciones,
        requisitos: curso.proyectoFinal.requisitos,
        politica: {
          archivoObligatorio: true,
          maxEntregas: 3,
          maxEnlaces: 3,
          hostsEnlace: [...HOSTS_EVIDENCIA_PERMITIDOS],
          maxArchivos: 1,
          formatosArchivo: ["pdf", "docx"],
          maxArchivoBytes: MAX_FILE_SIZE
        }
      };
    }
  }

  async entregarProyecto(datos: ProyectoEntregaInput): Promise<ProyectoEntrega> {
    if (!datos.documento) {
      throw new ApiError(
        400,
        "Debes adjuntar obligatoriamente un documento PDF o DOCX para registrar tu entrega."
      );
    }

    const curso = await resolverCursoPrincipal();
    const formData = new FormData();
    formData.append("solicitudId", datos.solicitudId || generarSolicitudId());
    formData.append("documento", datos.documento);

    const enlacesLimpios = (datos.enlaces || [])
      .map((u) => u.trim())
      .filter((u) => u.length > 0);

    if (enlacesLimpios.length > 0) {
      formData.append(
        "evidencias",
        JSON.stringify(enlacesLimpios.map((url) => ({ tipo: "enlace", url })))
      );
    }

    const respuesta = await apiRequest<ProjectSubmissionResponseDto>(
      `/cursos/${curso.id}/entregas-proyecto`,
      {
        method: "POST",
        body: formData,
        timeoutMs: 30_000
      }
    );

    return mapearEntregaProyecto(respuesta);
  }

  async obtenerHistorialEntregasProyecto(): Promise<ProyectoEntrega[]> {
    const curso = await resolverCursoPrincipal();
    try {
      const historial = await apiRequest<ProjectSubmissionHistoryResponseDto>(
        `/cursos/${curso.id}/entregas-proyecto?pagina=1&limite=10`
      );
      return historial.items.map(mapearEntregaProyecto);
    } catch (err: unknown) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
        return [];
      }
      throw err;
    }
  }

  async obtenerEntregaProyecto(): Promise<ProyectoEntrega | null> {
    const entregas = await this.obtenerHistorialEntregasProyecto();
    return entregas[0] || null;
  }

  async descargarDocumentoProyecto(
    entregaId: string
  ): Promise<{ blob: Blob; nombreSugerido: string }> {
    return apiDownloadBlob(`/entregas-proyecto/${entregaId}/documento`);
  }

  async obtenerExamenFinal(): Promise<ExamenFinal | null> {
    const curso = await resolverCursoPrincipal();
    try {
      const lista = await apiRequest<EvaluationListResponseDto>(
        `/evaluaciones?tipo=examen_final&cursoId=${encodeURIComponent(curso.id)}&pagina=1&limite=5`
      );
      const ev = lista.items[0];
      if (!ev) return null;

      return {
        id: ev.id,
        cursoId: ev.cursoId,
        version: ev.version,
        titulo: "Examen Final Integrador",
        descripcion: `Evaluación global de acreditación del curso "${curso.titulo}". Requiere mínimo ${ev.minimoAprobatorio}% de aciertos (máximo 3 intentos).`,
        calificacionMinimaAprobatoria: ev.minimoAprobatorio || UMBRAL_CALIFICACION_APROBATORIA,
        preguntas: ev.preguntas.map((p) => ({
          id: p.id,
          enunciado: p.texto,
          opciones: p.opciones.map((o) => ({ id: o.id, texto: o.texto }))
        }))
      };
    } catch (err: unknown) {
      if (err instanceof ApiError && (err.status === 403 || err.status === 404)) {
        return null;
      }
      throw err;
    }
  }

  async registrarIntentoExamenFinal(datos: {
    evaluacionId?: string;
    version?: number;
    solicitudId?: string;
    usuarioId: string;
    respuestasUsuario: Record<string, string>;
  }): Promise<IntentoExamenFinal> {
    if (!datos.evaluacionId) {
      throw new ApiError(400, "No se encontró una versión activa del examen final.");
    }

    const curso = await resolverCursoPrincipal();
    const respuestas = Object.entries(datos.respuestasUsuario).map(([preguntaId, opcionId]) => ({
      preguntaId,
      opcionId
    }));

    const dto = await apiRequest<AttemptResponseDto>(
      `/evaluaciones/${datos.evaluacionId}/intentos?cursoId=${encodeURIComponent(curso.id)}`,
      {
        method: "POST",
        body: {
          version: datos.version ?? 1,
          solicitudId: datos.solicitudId || generarSolicitudId(),
          respuestas
        }
      }
    );

    const respuestasMapa: Record<string, string> = {};
    dto.respuestas.forEach((r) => {
      respuestasMapa[r.preguntaId] = r.opcionId;
    });

    return {
      id: dto.id,
      evaluacionId: dto.evaluacionId,
      cursoId: dto.cursoId,
      version: dto.version,
      solicitudId: dto.solicitudId,
      usuarioId: datos.usuarioId,
      calificacion: dto.porcentaje,
      aprobado: dto.aprobado,
      respuestasUsuario: respuestasMapa,
      fecha: dto.fecha,
      totalPreguntas: dto.total,
      aciertos: dto.aciertos
    };
  }

  async obtenerHistorialExamenFinal(usuarioId: string): Promise<IntentoExamenFinal[]> {
    const curso = await resolverCursoPrincipal();
    const historial = await apiRequest<AttemptHistoryResponseDto>(
      `/intentos-evaluacion?cursoId=${encodeURIComponent(curso.id)}&pagina=1&limite=50&orden=fecha_desc`
    );

    return historial.items
      .filter((item) => item.moduloId === null || item.moduloId === undefined)
      .map((dto) => {
        const respuestasMapa: Record<string, string> = {};
        dto.respuestas.forEach((r) => {
          respuestasMapa[r.preguntaId] = r.opcionId;
        });
        return {
          id: dto.id,
          evaluacionId: dto.evaluacionId,
          cursoId: dto.cursoId,
          version: dto.version,
          solicitudId: dto.solicitudId,
          usuarioId,
          calificacion: dto.porcentaje,
          aprobado: dto.aprobado,
          respuestasUsuario: respuestasMapa,
          fecha: dto.fecha,
          totalPreguntas: dto.total,
          aciertos: dto.aciertos
        };
      });
  }
}

export class ApiProgresoService implements IProgresoService {
  private cierreService = new ApiCierreService();

  async obtenerProgresoGlobal(): Promise<ProgresoGlobal> {
    const curso = await resolverCursoPrincipal();
    const [progresoCurso, entregas, historialIntentos] = await Promise.all([
      apiRequest<CourseProgressResponseDto>(`/cursos/${curso.id}/progreso`),
      this.cierreService.obtenerHistorialEntregasProyecto().catch(() => []),
      apiRequest<AttemptHistoryResponseDto>(
        `/intentos-evaluacion?cursoId=${encodeURIComponent(curso.id)}&pagina=1&limite=50`
      ).catch(() => ({ items: [], pagina: 1, limite: 50, hayMas: false }))
    ]);

    const modulosCompletados = progresoCurso.modulos.filter(
      (m) => m.estado === "completado" && m.aprobado
    ).length;
    const totalModulos = progresoCurso.modulos.length || 5;

    const examenFinalAprobado =
      progresoCurso.estado === "completado" ||
      historialIntentos.items.some(
        (i) => (i.moduloId === null || i.moduloId === undefined) && i.aprobado
      );

    return {
      cursoId: curso.id,
      cursoTitulo: curso.titulo,
      estadoCurso: progresoCurso.estado,
      porcentajeCompletado: Math.round(progresoCurso.porcentajeGlobal),
      leccionesCompletadas: progresoCurso.leccionesCompletadas,
      totalLecciones: progresoCurso.totalLecciones || 50,
      modulosCompletados,
      totalModulos,
      todosModulosCompletados: totalModulos > 0 && modulosCompletados >= totalModulos,
      proyectoEntregado: entregas.length > 0,
      examenFinalAprobado,
      rachaDias: progresoCurso.racha.diasActuales,
      mejorRacha: progresoCurso.racha.mejorRacha
    };
  }

  async actualizarRacha(): Promise<number> {
    const progreso = await this.obtenerProgresoGlobal();
    return progreso.rachaDias;
  }
}

export class ApiIASimuladorService implements IIASimuladorService {
  async generarRetroalimentacion(): Promise<SimuladorRetroalimentacion> {
    throw new ApiError(
      400,
      "Usa modulosService.solicitarRetroalimentacionSimulador(respuestaId) para consultar la IA del backend."
    );
  }
}

export const apiAuthService = new ApiAuthService();
export const apiModulosService = new ApiModulosService();
export const apiCierreService = new ApiCierreService();
export const apiProgresoService = new ApiProgresoService();
export const apiIaSimuladorService = new ApiIASimuladorService();
export { ApiError };
