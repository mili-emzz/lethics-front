export type RolUsuario = "estudiante" | "profesionista" | "casual" | "administrador";

export type TamanoLetra = "pequeno" | "normal" | "grande" | "extra";

export interface Usuario {
  id: string;
  nombreCompleto: string;
  correo: string;
  correoVerificado: boolean;
  rol: RolUsuario;
  avatarUrl?: string;
  fechaRegistro: string;
  rachaDias: number;
  mejorRacha?: number;
  ultimaConexion: string;
}

export type EstadoModulo = "bloqueado" | "pendiente" | "en_progreso" | "completado";

export type TipoBloqueLeccion =
  | "titulo"
  | "parrafo"
  | "lista"
  | "tabla"
  | "destacado"
  | "recurso";

export type VarianteDestacado = "nota" | "ejemplo" | "advertencia";

export type TipoRecursoLeccion = "flashcards" | "cuestionario" | "simulador";

export type EstadoLeccion = "no_iniciada" | "en_progreso" | "completada";

export interface BloqueLeccion {
  tipo: TipoBloqueLeccion;
  texto?: string;
  ordenada?: boolean;
  items?: string[];
  encabezados?: string[];
  filas?: string[][];
  variante?: VarianteDestacado;
  recurso?: TipoRecursoLeccion;
  operativo?: boolean;
}

export interface LeccionResumen {
  id: string;
  moduloId: string;
  cursoId: string;
  orden: number;
  titulo: string;
  version: number;
  estado: EstadoLeccion;
  puntoActual: number | null;
  actualizadoEn?: string | null;
  completadaEn?: string | null;
}

export interface LeccionDetalle extends LeccionResumen {
  bloques: BloqueLeccion[];
}

export interface SeccionContenido {
  id: string;
  titulo: string;
  contenido: string;
  orden: number;
}

export interface Leccion {
  id: string;
  moduloId: string;
  titulo: string;
  descripcion: string;
  duracionEstimadaMinutos: number;
  secciones: SeccionContenido[];
  completada: boolean;
  ultimaSeccionGuardada?: number;
}

export interface Flashcard {
  id: string;
  moduloId: string;
  orden?: number;
  pregunta: string;
  respuesta: string;
  categoria: string;
}

export type ModoSimulador = "guiado" | "ia_asistida";
export type EstadoIASimulador = "pendiente_ia" | "evaluada" | "error_ia";

export interface SimuladorCaso {
  id: string;
  moduloId: string;
  titulo: string;
  dilema: string;
  contexto: string;
  version?: number;
  modo?: ModoSimulador;
  rolesInvolucrados: string[];
  preguntasGuia: string[];
}

export interface SimuladorRetroalimentacion {
  analisisTexto?: string;
  modelo?: string | null;
  generadoEn?: string | null;
  perspectivaEtica: string;
  puntosFuertes: string[];
  areasMejora: string[];
  reflexionFinal: string;
  cumpleCriterios: boolean;
}

export interface SimuladorRespuesta {
  id?: string;
  casoId: string;
  moduloId: string;
  version?: number;
  textoRespuesta: string;
  fechaEnvio: string;
  estadoIA?: EstadoIASimulador;
  retroalimentacionIA: SimuladorRetroalimentacion | null;
  errorIA?: string;
}

export interface OpcionPregunta {
  id: string;
  texto: string;
}

export interface Pregunta {
  id: string;
  cuestionarioId: string;
  enunciado: string;
  opciones: OpcionPregunta[];
  opcionCorrectaId?: string;
  explicacion?: string;
}

export interface Cuestionario {
  id: string;
  cursoId?: string;
  moduloId: string;
  version?: number;
  titulo: string;
  descripcion: string;
  preguntas: Pregunta[];
  calificacionMinimaAprobatoria: number; // Por regla RN-03: 70
}

export interface IntentoCuestionario {
  id: string;
  cuestionarioId: string;
  cursoId?: string;
  moduloId: string | null;
  version?: number;
  solicitudId?: string;
  usuarioId: string;
  calificacion: number; // 0 a 100
  aprobado: boolean;
  respuestasUsuario: Record<string, string>; // preguntaId -> opcionSeleccionadaId
  fecha: string;
  totalPreguntas: number;
  aciertos: number;
}

export interface Modulo {
  id: string;
  cursoId?: string;
  numero: number;
  titulo: string;
  descripcion: string;
  objetivos: string[];
  planEstudio: string[];
  duracionHoras: number;
  estado: EstadoModulo;
  disponible?: boolean;
  leccionesResumen?: LeccionResumen[];
  leccionesCompletadasCount?: number;
  totalLeccionesCount?: number;
  leccion: Leccion;
  flashcards: Flashcard[];
  simulador: SimuladorCaso;
  cuestionario: Cuestionario;
  simuladorCompletado: boolean;
  cuestionarioAprobado: boolean;
  mejorCalificacionCuestionario?: number;
}

export interface PoliticaProyecto {
  archivoObligatorio?: boolean;
  maxEntregas: number;
  maxEnlaces: number;
  hostsEnlace: string[];
  maxArchivos: number;
  formatosArchivo: string[];
  maxArchivoBytes: number;
}

export interface InstruccionesProyecto {
  cursoId: string;
  instrucciones: string;
  requisitos?: string[];
  politica: PoliticaProyecto;
}

export interface EvidenciaProyecto {
  tipo: "enlace" | "archivo";
  url?: string;
  nombre?: string;
  mime?: string;
  bytes?: number;
}

export interface ProyectoEntregaInput {
  usuarioId: string;
  solicitudId?: string;
  documento?: File;
  enlaces?: string[];
  titulo?: string;
  descripcion?: string;
  enlaceRepositorio?: string;
  nombreArchivo?: string;
  tamanoArchivoBytes?: number;
}

export interface ProyectoEntrega {
  id: string;
  cursoId?: string;
  solicitudId?: string;
  usuarioId?: string;
  estado?: "registrada";
  titulo: string;
  descripcion: string;
  enlaceRepositorio?: string;
  enlaces?: string[];
  nombreArchivo?: string;
  mimeArchivo?: string;
  tamanoArchivoBytes?: number;
  evidencias?: EvidenciaProyecto[];
  fechaEntrega: string;
  aprobado: boolean;
  retroalimentacion?: string;
}

export interface ExamenFinalPregunta {
  id: string;
  enunciado: string;
  moduloOrigenNumero?: number;
  opciones: OpcionPregunta[];
  opcionCorrectaId?: string;
  explicacion?: string;
}

export interface ExamenFinal {
  id: string;
  cursoId?: string;
  version?: number;
  titulo: string;
  descripcion: string;
  preguntas: ExamenFinalPregunta[];
  calificacionMinimaAprobatoria: number; // 70
}

export interface IntentoExamenFinal {
  id: string;
  evaluacionId?: string;
  cursoId?: string;
  version?: number;
  solicitudId?: string;
  usuarioId: string;
  calificacion: number;
  aprobado: boolean;
  respuestasUsuario: Record<string, string>;
  fecha: string;
  totalPreguntas: number;
  aciertos: number;
}

export interface ProgresoGlobal {
  cursoId?: string;
  cursoTitulo?: string;
  estadoCurso?: "en_curso" | "completado";
  porcentajeCompletado: number; // 0 a 100
  leccionesCompletadas?: number;
  totalLecciones?: number;
  modulosCompletados: number;
  totalModulos: number;
  todosModulosCompletados: boolean;
  proyectoEntregado: boolean;
  examenFinalAprobado: boolean;
  rachaDias: number;
  mejorRacha?: number;
}
