import {
  BloqueLeccion,
  EstadoIASimulador,
  EstadoLeccion,
  EvidenciaProyecto,
  ModoSimulador,
  PoliticaProyecto
} from "@/types";

export interface AuthMessageDto {
  message: string;
}

export interface LoginResponseDto {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface UserMeResponseDto {
  id: string;
  nombre: string;
  correo: string;
  rol: string;
}

export interface CourseSummaryDto {
  id: string;
  titulo: string;
}

export interface CourseListResponseDto {
  items: CourseSummaryDto[];
  pagina: number;
  limite: number;
  hayMas: boolean;
}

export interface CourseFinalProjectDto {
  instrucciones: string;
  requisitos: string[];
  formatosPermitidos: string[];
}

export interface CourseDetailResponseDto {
  id: string;
  titulo: string;
  proyectoFinal: CourseFinalProjectDto;
}

export interface ModuleSummaryDto {
  id: string;
  orden: number;
  titulo: string;
  disponible: boolean;
}

export interface ModuleListResponseDto {
  cursoId: string;
  items: ModuleSummaryDto[];
}

export interface LessonSummaryDto {
  id: string;
  orden: number;
  titulo: string;
  version: number;
}

export interface LessonListResponseDto {
  moduloId: string;
  cursoId: string;
  items: LessonSummaryDto[];
}

export interface LessonDetailResponseDto {
  id: string;
  moduloId: string;
  cursoId: string;
  orden: number;
  titulo: string;
  version: number;
  secciones: BloqueLeccion[];
}

export interface FlashcardItemDto {
  id: string;
  orden: number;
  concepto: string;
  definicion: string;
}

export interface FlashcardDeckResponseDto {
  moduloId: string;
  cursoId: string;
  items: FlashcardItemDto[];
}

export interface CourseModuleProgressDto {
  moduloId: string;
  orden: number;
  estado: "bloqueado" | "disponible" | "completado";
  aprobado: boolean;
  simulador: boolean;
  leccionesCompletadas: number;
}

export interface StreakResponseDto {
  diasActuales: number;
  mejorRacha: number;
  zonaHoraria: string;
}

export interface CourseProgressResponseDto {
  cursoId: string;
  estado: "en_curso" | "completado";
  fechaFinalizacion?: string | null;
  porcentajeGlobal: number;
  leccionesCompletadas: number;
  totalLecciones: number;
  modulos: CourseModuleProgressDto[];
  racha: StreakResponseDto;
}

export interface ModuleLessonProgressItemDto {
  leccionId: string;
  estado: EstadoLeccion;
  puntoActual?: number | null;
  actualizadoEn?: string | null;
  completadaEn?: string | null;
  orden: number;
}

export interface ModuleProgressResponseDto {
  moduloId: string;
  cursoId: string;
  items: ModuleLessonProgressItemDto[];
}

export interface LessonProgressResponseDto {
  leccionId: string;
  estado: EstadoLeccion;
  puntoActual?: number | null;
  actualizadoEn?: string | null;
  completadaEn?: string | null;
}

export interface SimulatorItemDto {
  id: string;
  titulo: string;
  version: number;
  contexto: string;
  consigna: string;
  modo: ModoSimulador;
}

export interface SimulatorListResponseDto {
  moduloId: string;
  cursoId: string;
  items: SimulatorItemDto[];
}

export interface SimulatorAnswerResponseDto {
  id: string;
  simuladorId: string;
  version: number;
  decision: string;
  fecha: string;
  estadoIA: EstadoIASimulador;
}

export interface SimulatorAnswerHistoryResponseDto {
  items: SimulatorAnswerResponseDto[];
  pagina: number;
  limite: number;
  hayMas: boolean;
}

export interface FeedbackResponseDto {
  respuestaId: string;
  estado: "procesando" | "completada" | "error";
  analisis?: string | null;
  modelo?: string | null;
  generadoEn?: string | null;
}

export interface EvaluationOptionResponseDto {
  id: string;
  texto: string;
}

export interface EvaluationQuestionResponseDto {
  id: string;
  texto: string;
  opciones: EvaluationOptionResponseDto[];
}

export interface EvaluationResponseDto {
  id: string;
  cursoId: string;
  moduloId?: string | null;
  tipo: "cuestionario" | "examen_final";
  version: number;
  minimoAprobatorio: number;
  preguntas: EvaluationQuestionResponseDto[];
}

export interface EvaluationListResponseDto {
  items: EvaluationResponseDto[];
  pagina: number;
  limite: number;
}

export interface AnswerDto {
  preguntaId: string;
  opcionId: string;
}

export interface AttemptResponseDto {
  id: string;
  evaluacionId: string;
  cursoId: string;
  moduloId?: string | null;
  version: number;
  solicitudId: string;
  respuestas: AnswerDto[];
  aciertos: number;
  total: number;
  porcentaje: number;
  aprobado: boolean;
  fecha: string;
}

export interface AttemptHistoryResponseDto {
  items: AttemptResponseDto[];
  pagina: number;
  limite: number;
  hayMas: boolean;
}

export interface ProjectInstructionsResponseDto {
  cursoId: string;
  instrucciones: string;
  politica: PoliticaProyecto;
}

export interface ProjectSubmissionResponseDto {
  id: string;
  cursoId: string;
  solicitudId: string;
  estado: "registrada";
  fechaEntrega: string;
  evidencias: EvidenciaProyecto[];
}

export interface ProjectSubmissionHistoryResponseDto {
  items: ProjectSubmissionResponseDto[];
  pagina: number;
  limite: number;
  hayMas: boolean;
}
