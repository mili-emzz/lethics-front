import {
  Usuario,
  Modulo,
  LeccionResumen,
  LeccionDetalle,
  Flashcard,
  SimuladorCaso,
  IntentoCuestionario,
  Cuestionario,
  SimuladorRespuesta,
  SimuladorRetroalimentacion,
  InstruccionesProyecto,
  ProyectoEntregaInput,
  ProyectoEntrega,
  IntentoExamenFinal,
  ExamenFinal,
  ProgresoGlobal
} from "@/types";

export type OrdenHistorialEvaluaciones =
  | "fecha_desc"
  | "fecha_asc"
  | "porcentaje_desc"
  | "porcentaje_asc";

export interface FiltrosHistorialEvaluaciones {
  moduloId?: string;
  orden?: OrdenHistorialEvaluaciones;
}

export interface ResultadoCompletarLeccion {
  completada: boolean;
  requiereActividad?: "simulador" | "cuestionario";
  mensaje?: string;
}

export interface IAuthService {
  iniciarSesion(correo: string, contrasena: string): Promise<Usuario>;
  registrarse(datos: {
    nombreCompleto: string;
    correo: string;
    contrasena: string;
    rol?: string;
  }): Promise<{ mensaje: string; tiempoExpiracionSegundos: number }>;
  verificarCodigoCorreo(correo: string, codigo: string): Promise<boolean>;
  reenviarCodigoCorreo(correo: string): Promise<number>; // retorna segundos de vigencia (300)
  recuperarContrasena(correo: string): Promise<boolean>;
  restablecerContrasena(token: string, nuevaContrasena: string): Promise<boolean>;
  obtenerUsuarioActual(): Promise<Usuario | null>;
  cerrarSesion(): Promise<void>;
}

export interface IModulosService {
  obtenerTodos(): Promise<Modulo[]>;
  obtenerPorId(moduloId: string): Promise<Modulo | null>;
  obtenerLeccionesModulo(moduloId: string): Promise<LeccionResumen[]>;
  obtenerLeccionDetalle(moduloId: string, leccionId: string): Promise<LeccionDetalle>;
  guardarProgresoLeccion(leccionOModuloId: string, puntoActual: number): Promise<void>;
  marcarLeccionCompletada(leccionOModuloId: string): Promise<ResultadoCompletarLeccion>;
  obtenerFlashcardsModulo(moduloId: string): Promise<Flashcard[]>;
  obtenerSimuladorModulo(moduloId: string): Promise<{
    caso: SimuladorCaso | null;
    ultimaRespuesta: SimuladorRespuesta | null;
  }>;
  enviarRespuestaSimulador(
    moduloId: string,
    casoId: string,
    textoRespuesta: string,
    versionCaso?: number
  ): Promise<SimuladorRespuesta>;
  solicitarRetroalimentacionSimulador(respuestaId: string): Promise<SimuladorRetroalimentacion>;
  obtenerCuestionarioModulo(moduloId: string): Promise<Cuestionario | null>;
  registrarIntentoCuestionario(datos: {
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
  }): Promise<IntentoCuestionario>;
  obtenerHistorialIntentos(
    usuarioId: string,
    filtros?: FiltrosHistorialEvaluaciones
  ): Promise<IntentoCuestionario[]>;
}

export interface ICierreService {
  obtenerInstruccionesProyecto(): Promise<InstruccionesProyecto>;
  entregarProyecto(datos: ProyectoEntregaInput): Promise<ProyectoEntrega>;
  obtenerEntregaProyecto(usuarioId: string): Promise<ProyectoEntrega | null>;
  obtenerHistorialEntregasProyecto(usuarioId: string): Promise<ProyectoEntrega[]>;
  descargarDocumentoProyecto(entregaId: string): Promise<{ blob: Blob; nombreSugerido: string }>;
  obtenerExamenFinal(): Promise<ExamenFinal | null>;
  registrarIntentoExamenFinal(datos: {
    evaluacionId?: string;
    version?: number;
    solicitudId?: string;
    usuarioId: string;
    respuestasUsuario: Record<string, string>;
    calificacion?: number;
    aprobado?: boolean;
    totalPreguntas?: number;
    aciertos?: number;
  }): Promise<IntentoExamenFinal>;
  obtenerHistorialExamenFinal(usuarioId: string): Promise<IntentoExamenFinal[]>;
}

export interface IProgresoService {
  obtenerProgresoGlobal(usuarioId: string): Promise<ProgresoGlobal>;
  actualizarRacha(usuarioId: string): Promise<number>;
}

export interface IIASimuladorService {
  generarRetroalimentacion(
    moduloNumero: number,
    tituloCaso: string,
    dilema: string,
    respuestaEstudiante: string
  ): Promise<SimuladorRetroalimentacion>;
}
