import {
  Usuario,
  Modulo,
  LeccionResumen,
  LeccionDetalle,
  Flashcard,
  SimuladorCaso,
  Cuestionario,
  IntentoCuestionario,
  SimuladorRespuesta,
  SimuladorRetroalimentacion,
  InstruccionesProyecto,
  ProyectoEntregaInput,
  ProyectoEntrega,
  IntentoExamenFinal,
  ExamenFinal,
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
  USUARIO_INICIAL_MOCK,
  MODULOS_SEMILLA,
  EXAMEN_FINAL_SEMILLA,
  INTENTOS_INICIALES_MOCK
} from "./seedData";
import {
  calcularEstadoModulos,
  esTokenVerificacionValido,
  calcularProgresoGlobalTotal,
  calcularPorcentajeAciertos,
  esCalificacionAprobatoria,
  MINUTOS_EXPIRACION_VERIFICACION
} from "@/lib/rules";
import { HOSTS_EVIDENCIA_PERMITIDOS, MAX_FILE_SIZE } from "@/lib/validations";

const STORAGE_KEYS = {
  USUARIO: "lethics_usuario_sesion",
  MODULOS: "lethics_modulos_progreso",
  INTENTOS: "lethics_historial_intentos",
  ENTREGAS_PROYECTO: "lethics_entregas_proyecto",
  INTENTOS_EXAMEN: "lethics_intentos_examen",
  TOKEN_VERIFICACION: "lethics_token_verificacion"
};

function getStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Manejo silencioso en entornos restringidos
  }
}

export class MockIASimuladorService implements IIASimuladorService {
  async generarRetroalimentacion(
    moduloNumero: number,
    tituloCaso: string,
    dilema: string,
    respuestaEstudiante: string
  ): Promise<SimuladorRetroalimentacion> {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const textoLimpio = respuestaEstudiante.toLowerCase();
    const mencionaInteresPublico =
      textoLimpio.includes("público") ||
      textoLimpio.includes("publico") ||
      textoLimpio.includes("vida") ||
      textoLimpio.includes("seguridad") ||
      textoLimpio.includes("paciente") ||
      textoLimpio.includes("usuario");

    const puntosFuertes: string[] = [
      "Planteamiento estructurado enfocado en las consecuencias prácticas de la decisión.",
      "Identificación clara de los actores vulnerables involucrados en el escenario."
    ];

    if (mencionaInteresPublico) {
      puntosFuertes.push(
        "Priorización acertada del bienestar y seguridad de los usuarios sobre la premura operativa."
      );
    }

    const areasMejora: string[] = [
      "Puedes profundizar en la formalización de canales de escalamiento técnico y auditoría interna.",
      "Considera articular los artículos concretos de los códigos deontológicos (ACM/IEEE) aplicables."
    ];

    const perspectiva = `Tu razonamiento aborda el dilema del Módulo ${moduloNumero} ('${tituloCaso}') frente a '${dilema.slice(0, 80)}...' desde una postura de impacto sistémico y responsabilidad técnica.`;
    const reflexion =
      "La verdadera integridad profesional no se demuestra cuando todo marcha en calma, sino cuando sostener el estándar ético implica resistir presiones de tiempo y presupuesto.";

    return {
      analisisTexto: `${perspectiva}\n\n${puntosFuertes.map((p) => `• ${p}`).join("\n")}\n${areasMejora.map((a) => `• ${a}`).join("\n")}\n\n${reflexion}`,
      perspectivaEtica: perspectiva,
      puntosFuertes,
      areasMejora,
      reflexionFinal: reflexion,
      cumpleCriterios: true
    };
  }
}

export class MockAuthService implements IAuthService {
  async iniciarSesion(correo: string, contrasena: string): Promise<Usuario> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const usuarioGuardado = getStorage<Usuario | null>(STORAGE_KEYS.USUARIO, null);

    if (usuarioGuardado && usuarioGuardado.correo.toLowerCase() === correo.toLowerCase()) {
      return usuarioGuardado;
    }

    const usuario: Usuario = {
      ...USUARIO_INICIAL_MOCK,
      correo: correo || USUARIO_INICIAL_MOCK.correo
    };
    if (contrasena.length > 0) {
      setStorage(STORAGE_KEYS.USUARIO, usuario);
    }
    return usuario;
  }

  async registrarse(datos: {
    nombreCompleto: string;
    correo: string;
    contrasena: string;
    rol?: string;
  }): Promise<{ mensaje: string; tiempoExpiracionSegundos: number }> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const rolValido: RolUsuario = (["estudiante", "profesionista", "casual"].includes(
      datos.rol || "estudiante"
    )
      ? datos.rol
      : "estudiante") as RolUsuario;

    const nuevoUsuario: Usuario = {
      id: `usr_${Date.now()}`,
      nombreCompleto: datos.nombreCompleto,
      correo: datos.correo,
      correoVerificado: false,
      rol: rolValido,
      fechaRegistro: new Date().toISOString(),
      rachaDias: 1,
      ultimaConexion: new Date().toISOString()
    };

    setStorage(STORAGE_KEYS.USUARIO, nuevoUsuario);

    const segundos = MINUTOS_EXPIRACION_VERIFICACION * 60;
    setStorage(STORAGE_KEYS.TOKEN_VERIFICACION, {
      correo: datos.correo,
      codigo: "123456",
      creadoEn: new Date().toISOString(),
      expiraEn: Date.now() + segundos * 1000
    });

    return {
      mensaje: "Solicitud recibida.",
      tiempoExpiracionSegundos: segundos
    };
  }

  async verificarCodigoCorreo(correo: string, codigo: string): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const token = getStorage<{ correo: string; codigo: string; creadoEn: string } | null>(
      STORAGE_KEYS.TOKEN_VERIFICACION,
      null
    );

    if (!token) return true;

    const esValido = esTokenVerificacionValido(new Date(token.creadoEn));
    if (!esValido) {
      throw new Error("El código de verificación ha expirado (límite de 5 minutos). Solicita uno nuevo.");
    }

    if (codigo !== "123456" && token.codigo !== codigo) {
      throw new Error("El código ingresado es incorrecto.");
    }

    const usuario = getStorage<Usuario | null>(STORAGE_KEYS.USUARIO, USUARIO_INICIAL_MOCK);
    if (usuario && (!token.correo || token.correo === correo)) {
      usuario.correoVerificado = true;
      setStorage(STORAGE_KEYS.USUARIO, usuario);
    }
    return true;
  }

  async reenviarCodigoCorreo(correo: string): Promise<number> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const expiracion = Date.now() + MINUTOS_EXPIRACION_VERIFICACION * 60 * 1000;
    setStorage(STORAGE_KEYS.TOKEN_VERIFICACION, {
      correo,
      codigo: "123456",
      creadoEn: new Date().toISOString(),
      expiraEn: expiracion
    });
    return MINUTOS_EXPIRACION_VERIFICACION * 60;
  }

  async recuperarContrasena(correo: string): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return correo.length > 0;
  }

  async restablecerContrasena(token: string, nuevaContrasena: string): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return token.length > 0 && nuevaContrasena.length >= 8;
  }

  async obtenerUsuarioActual(): Promise<Usuario | null> {
    return getStorage<Usuario | null>(STORAGE_KEYS.USUARIO, USUARIO_INICIAL_MOCK);
  }

  async cerrarSesion(): Promise<void> {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEYS.USUARIO);
    }
  }
}

export class MockModulosService implements IModulosService {
  private iaService = new MockIASimuladorService();

  async obtenerTodos(): Promise<Modulo[]> {
    const modulosGuardados = getStorage<Modulo[]>(STORAGE_KEYS.MODULOS, MODULOS_SEMILLA);
    const modulosActualizados = calcularEstadoModulos(modulosGuardados);
    setStorage(STORAGE_KEYS.MODULOS, modulosActualizados);
    return modulosActualizados;
  }

  async obtenerPorId(moduloId: string): Promise<Modulo | null> {
    const modulos = await this.obtenerTodos();
    return modulos.find((m) => m.id === moduloId) || null;
  }

  async obtenerLeccionesModulo(moduloId: string): Promise<LeccionResumen[]> {
    const modulo = await this.obtenerPorId(moduloId);
    if (!modulo) return [];
    return [
      {
        id: modulo.leccion.id,
        moduloId: modulo.id,
        cursoId: "curso_mock_01",
        orden: 1,
        titulo: modulo.leccion.titulo,
        version: 1,
        estado: modulo.leccion.completada
          ? "completada"
          : modulo.leccion.ultimaSeccionGuardada !== undefined
          ? "en_progreso"
          : "no_iniciada",
        puntoActual: modulo.leccion.ultimaSeccionGuardada ?? 0
      }
    ];
  }

  async obtenerLeccionDetalle(moduloId: string, leccionId: string): Promise<LeccionDetalle> {
    const modulo = await this.obtenerPorId(moduloId);
    if (!modulo) {
      throw new Error("No se encontró la lección solicitada.");
    }
    const bloques = modulo.leccion.secciones.flatMap((sec) => [
      { tipo: "titulo" as const, texto: sec.titulo },
      { tipo: "parrafo" as const, texto: sec.contenido }
    ]);

    return {
      id: leccionId || modulo.leccion.id,
      moduloId: modulo.id,
      cursoId: "curso_mock_01",
      orden: 1,
      titulo: modulo.leccion.titulo,
      version: 1,
      estado: modulo.leccion.completada ? "completada" : "en_progreso",
      puntoActual: modulo.leccion.ultimaSeccionGuardada ?? 0,
      bloques
    };
  }

  async guardarProgresoLeccion(leccionOModuloId: string, puntoActual: number): Promise<void> {
    const modulos = await this.obtenerTodos();
    const indice = modulos.findIndex(
      (m) => m.id === leccionOModuloId || m.leccion.id === leccionOModuloId
    );
    if (indice !== -1) {
      modulos[indice].leccion.ultimaSeccionGuardada = puntoActual;
      setStorage(STORAGE_KEYS.MODULOS, modulos);
    }
  }

  async marcarLeccionCompletada(leccionOModuloId: string): Promise<ResultadoCompletarLeccion> {
    const modulos = await this.obtenerTodos();
    const indice = modulos.findIndex(
      (m) => m.id === leccionOModuloId || m.leccion.id === leccionOModuloId
    );
    if (indice !== -1) {
      modulos[indice].leccion.completada = true;
      setStorage(STORAGE_KEYS.MODULOS, modulos);
    }
    return { completada: true };
  }

  async obtenerFlashcardsModulo(moduloId: string): Promise<Flashcard[]> {
    const modulo = await this.obtenerPorId(moduloId);
    return modulo?.flashcards || [];
  }

  async obtenerSimuladorModulo(moduloId: string): Promise<{
    caso: SimuladorCaso | null;
    ultimaRespuesta: SimuladorRespuesta | null;
  }> {
    const modulo = await this.obtenerPorId(moduloId);
    return {
      caso: modulo?.simulador || null,
      ultimaRespuesta: null
    };
  }

  async enviarRespuestaSimulador(
    moduloId: string,
    casoId: string,
    textoRespuesta: string
  ): Promise<SimuladorRespuesta> {
    const modulos = await this.obtenerTodos();
    const modulo = modulos.find((m) => m.id === moduloId);

    const retro = await this.iaService.generarRetroalimentacion(
      modulo ? modulo.numero : 1,
      modulo?.simulador.titulo || "Caso Ético",
      modulo?.simulador.dilema || "",
      textoRespuesta
    );

    if (modulo) {
      modulo.simuladorCompletado = true;
      const modulosRecalculados = calcularEstadoModulos(modulos);
      setStorage(STORAGE_KEYS.MODULOS, modulosRecalculados);
    }

    return {
      id: `resp_${Date.now()}`,
      casoId,
      moduloId,
      textoRespuesta,
      fechaEnvio: new Date().toISOString(),
      estadoIA: "evaluada",
      retroalimentacionIA: retro
    };
  }

  async solicitarRetroalimentacionSimulador(respuestaId: string): Promise<SimuladorRetroalimentacion> {
    return this.iaService.generarRetroalimentacion(
      1,
      "Caso Ético",
      `Reintento de análisis (${respuestaId})`,
      "Análisis ético enfocado en la seguridad de usuarios y estándares profesionales."
    );
  }

  async obtenerCuestionarioModulo(moduloId: string): Promise<Cuestionario | null> {
    const modulo = await this.obtenerPorId(moduloId);
    return modulo?.cuestionario || null;
  }

  async registrarIntentoCuestionario(datos: {
    cuestionarioId: string;
    moduloId: string;
    version?: number;
    solicitudId?: string;
    usuarioId: string;
    respuestasUsuario: Record<string, string>;
    calificacion?: number;
    aprobado?: boolean;
    totalPreguntas?: number;
    aciertos?: number;
  }): Promise<IntentoCuestionario> {
    const modulos = await this.obtenerTodos();
    const indice = modulos.findIndex((m) => m.id === datos.moduloId);
    const modulo = indice !== -1 ? modulos[indice] : null;

    let aciertos = datos.aciertos ?? 0;
    const totalPreguntas = datos.totalPreguntas ?? modulo?.cuestionario.preguntas.length ?? 0;

    if (datos.aciertos === undefined && modulo) {
      aciertos = 0;
      modulo.cuestionario.preguntas.forEach((p) => {
        if (p.opcionCorrectaId && datos.respuestasUsuario[p.id] === p.opcionCorrectaId) {
          aciertos += 1;
        }
      });
    }

    const calificacion = datos.calificacion ?? calcularPorcentajeAciertos(aciertos, totalPreguntas);
    const aprobado = datos.aprobado ?? esCalificacionAprobatoria(calificacion);

    const nuevoIntento: IntentoCuestionario = {
      id: `intento_${Date.now()}`,
      cuestionarioId: datos.cuestionarioId,
      moduloId: datos.moduloId,
      usuarioId: datos.usuarioId,
      calificacion,
      aprobado,
      respuestasUsuario: datos.respuestasUsuario,
      fecha: new Date().toISOString(),
      totalPreguntas,
      aciertos
    };

    const historial = getStorage<IntentoCuestionario[]>(
      STORAGE_KEYS.INTENTOS,
      INTENTOS_INICIALES_MOCK
    );
    historial.unshift(nuevoIntento);
    setStorage(STORAGE_KEYS.INTENTOS, historial);

    if (indice !== -1) {
      const actual = modulos[indice];
      actual.mejorCalificacionCuestionario = Math.max(
        actual.mejorCalificacionCuestionario || 0,
        calificacion
      );
      if (aprobado) {
        actual.cuestionarioAprobado = true;
      }
      setStorage(STORAGE_KEYS.MODULOS, calcularEstadoModulos(modulos));
    }

    return nuevoIntento;
  }

  async obtenerHistorialIntentos(
    usuarioId: string,
    filtros?: FiltrosHistorialEvaluaciones
  ): Promise<IntentoCuestionario[]> {
    const historial = getStorage<IntentoCuestionario[]>(
      STORAGE_KEYS.INTENTOS,
      INTENTOS_INICIALES_MOCK
    );
    let resultado = historial.filter(
      (i) => !usuarioId || i.usuarioId === usuarioId || i.usuarioId === "usr_estudiante_01"
    );
    if (filtros?.moduloId) {
      resultado = resultado.filter((i) => i.moduloId === filtros.moduloId);
    }
    if (filtros?.orden === "fecha_asc") {
      resultado = [...resultado].sort((a, b) => a.fecha.localeCompare(b.fecha));
    } else if (filtros?.orden === "porcentaje_desc") {
      resultado = [...resultado].sort((a, b) => b.calificacion - a.calificacion);
    } else if (filtros?.orden === "porcentaje_asc") {
      resultado = [...resultado].sort((a, b) => a.calificacion - b.calificacion);
    }
    return resultado;
  }
}

export class MockCierreService implements ICierreService {
  async obtenerInstruccionesProyecto(): Promise<InstruccionesProyecto> {
    return {
      cursoId: "curso_mock_01",
      instrucciones:
        "Elabora un documento de auditoría ética y plan de remediación técnica sobre un sistema de software crítico aplicando los principios estudiados en los 5 módulos.",
      requisitos: [
        "Documento en formato PDF o DOCX (máximo 10 MB).",
        "Hasta 3 enlaces opcionales HTTPS (GitHub, Google Drive, Google Docs o YouTube)."
      ],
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

  async entregarProyecto(datos: ProyectoEntregaInput): Promise<ProyectoEntrega> {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const nombreDoc = datos.documento?.name || datos.nombreArchivo || "proyecto-etica.pdf";
    const bytesDoc = datos.documento?.size || datos.tamanoArchivoBytes || 1024 * 512;
    const enlaces = (datos.enlaces || (datos.enlaceRepositorio ? [datos.enlaceRepositorio] : [])).filter(
      Boolean
    );

    const entrega: ProyectoEntrega = {
      id: `proy_${Date.now()}`,
      usuarioId: datos.usuarioId,
      solicitudId: datos.solicitudId || `sol_${Date.now()}`,
      estado: "registrada",
      titulo: datos.titulo || nombreDoc,
      descripcion:
        datos.descripcion || "Entrega registrada conforme a la política del proyecto integrador.",
      enlaceRepositorio: enlaces[0],
      enlaces,
      nombreArchivo: nombreDoc,
      tamanoArchivoBytes: bytesDoc,
      evidencias: [
        { tipo: "archivo", nombre: nombreDoc, bytes: bytesDoc, mime: datos.documento?.type || "application/pdf" },
        ...enlaces.map((url) => ({ tipo: "enlace" as const, url }))
      ],
      fechaEntrega: new Date().toISOString(),
      aprobado: true
    };

    const entregas = getStorage<ProyectoEntrega[]>(STORAGE_KEYS.ENTREGAS_PROYECTO, []);
    entregas.unshift(entrega);
    setStorage(STORAGE_KEYS.ENTREGAS_PROYECTO, entregas);
    return entrega;
  }

  async obtenerEntregaProyecto(usuarioId: string): Promise<ProyectoEntrega | null> {
    const entregas = await this.obtenerHistorialEntregasProyecto(usuarioId);
    return entregas[0] || null;
  }

  async obtenerHistorialEntregasProyecto(usuarioId: string): Promise<ProyectoEntrega[]> {
    const entregas = getStorage<ProyectoEntrega[]>(STORAGE_KEYS.ENTREGAS_PROYECTO, []);
    return entregas.filter((e) => !usuarioId || !e.usuarioId || e.usuarioId === usuarioId);
  }

  async descargarDocumentoProyecto(entregaId: string): Promise<{ blob: Blob; nombreSugerido: string }> {
    const blob = new Blob([`Documento simulado de entrega ${entregaId}`], {
      type: "application/pdf"
    });
    return { blob, nombreSugerido: `entrega-${entregaId}.pdf` };
  }

  async obtenerExamenFinal(): Promise<ExamenFinal | null> {
    return EXAMEN_FINAL_SEMILLA;
  }

  async registrarIntentoExamenFinal(datos: {
    evaluacionId?: string;
    version?: number;
    solicitudId?: string;
    usuarioId: string;
    respuestasUsuario: Record<string, string>;
    calificacion?: number;
    aprobado?: boolean;
    totalPreguntas?: number;
    aciertos?: number;
  }): Promise<IntentoExamenFinal> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const totalPreguntas = datos.totalPreguntas ?? EXAMEN_FINAL_SEMILLA.preguntas.length;
    let aciertos = datos.aciertos ?? 0;

    if (datos.aciertos === undefined) {
      EXAMEN_FINAL_SEMILLA.preguntas.forEach((p) => {
        if (p.opcionCorrectaId && datos.respuestasUsuario[p.id] === p.opcionCorrectaId) {
          aciertos += 1;
        }
      });
    }

    const calificacion = datos.calificacion ?? calcularPorcentajeAciertos(aciertos, totalPreguntas);
    const aprobado = datos.aprobado ?? esCalificacionAprobatoria(calificacion);

    const nuevoIntento: IntentoExamenFinal = {
      id: `examen_intento_${Date.now()}`,
      evaluacionId: datos.evaluacionId || EXAMEN_FINAL_SEMILLA.id,
      usuarioId: datos.usuarioId,
      calificacion,
      aprobado,
      respuestasUsuario: datos.respuestasUsuario,
      fecha: new Date().toISOString(),
      totalPreguntas,
      aciertos
    };
    const historial = getStorage<IntentoExamenFinal[]>(STORAGE_KEYS.INTENTOS_EXAMEN, []);
    historial.unshift(nuevoIntento);
    setStorage(STORAGE_KEYS.INTENTOS_EXAMEN, historial);
    return nuevoIntento;
  }

  async obtenerHistorialExamenFinal(usuarioId: string): Promise<IntentoExamenFinal[]> {
    const historial = getStorage<IntentoExamenFinal[]>(STORAGE_KEYS.INTENTOS_EXAMEN, []);
    return historial.filter(
      (i) => !usuarioId || i.usuarioId === usuarioId || i.usuarioId === "usr_estudiante_01"
    );
  }
}

export class MockProgresoService implements IProgresoService {
  private modulosService = new MockModulosService();
  private cierreService = new MockCierreService();

  async obtenerProgresoGlobal(usuarioId: string): Promise<ProgresoGlobal> {
    const modulos = await this.modulosService.obtenerTodos();
    const entrega = await this.cierreService.obtenerEntregaProyecto(usuarioId);
    const intentosExamen = await this.cierreService.obtenerHistorialExamenFinal(usuarioId);
    const examenAprobado = intentosExamen.some((i) => i.aprobado);

    const completados = modulos.filter(
      (m) => m.cuestionarioAprobado && m.simuladorCompletado
    ).length;

    const porcentaje = calcularProgresoGlobalTotal(
      modulos,
      Boolean(entrega),
      examenAprobado
    );

    const usuario = getStorage<Usuario | null>(STORAGE_KEYS.USUARIO, USUARIO_INICIAL_MOCK);

    return {
      porcentajeCompletado: porcentaje,
      leccionesCompletadas: completados * 10,
      totalLecciones: 50,
      modulosCompletados: completados,
      totalModulos: modulos.length,
      todosModulosCompletados: completados === modulos.length,
      proyectoEntregado: Boolean(entrega),
      examenFinalAprobado: examenAprobado,
      rachaDias: usuario?.rachaDias || 1
    };
  }

  async actualizarRacha(usuarioId: string): Promise<number> {
    const usuario = getStorage<Usuario | null>(STORAGE_KEYS.USUARIO, USUARIO_INICIAL_MOCK);
    if (!usuario || (usuarioId && usuario.id !== usuarioId)) return 1;
    usuario.rachaDias += 1;
    usuario.ultimaConexion = new Date().toISOString();
    setStorage(STORAGE_KEYS.USUARIO, usuario);
    return usuario.rachaDias;
  }
}

export const mockAuthService = new MockAuthService();
export const mockModulosService = new MockModulosService();
export const mockCierreService = new MockCierreService();
export const mockProgresoService = new MockProgresoService();
export const mockIaSimuladorService = new MockIASimuladorService();

export const authService = mockAuthService;
export const modulosService = mockModulosService;
export const cierreService = mockCierreService;
export const progresoService = mockProgresoService;
export const iaSimuladorService = mockIaSimuladorService;
