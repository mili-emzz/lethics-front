"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { modulosService } from "@/services";
import { Cuestionario, IntentoCuestionario } from "@/types";
import { generarSolicitudId } from "@/lib/utils";
import { CursoShell } from "@/components/layout/CursoShell";
import { CheckCircle2, XCircle, RotateCcw, Lock, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function CuestionarioPage({
  params
}: {
  params: Promise<{ moduloId: string }>;
}) {
  const { moduloId } = use(params);
  const { usuario, recargarProgreso } = useApp();

  const [cuestionario, setCuestionario] = useState<Cuestionario | null>(null);
  const [cargandoCuestionario, setCargandoCuestionario] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [indicePregunta, setIndicePregunta] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [solicitudId, setSolicitudId] = useState<string>(() => generarSolicitudId());
  const [resultado, setResultado] = useState<IntentoCuestionario | null>(null);
  const [revisando, setRevisando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      setCargandoCuestionario(true);
      setErrorCarga(null);
      try {
        const cuest = await modulosService.obtenerCuestionarioModulo(moduloId);
        if (activo) setCuestionario(cuest);
      } catch (err: unknown) {
        if (activo) {
          setErrorCarga(
            err instanceof Error ? err.message : "No se pudo consultar el cuestionario del módulo."
          );
        }
      } finally {
        if (activo) setCargandoCuestionario(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [moduloId]);

  if (cargandoCuestionario) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          role="status"
          aria-label="Cargando cuestionario"
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
        />
      </div>
    );
  }

  if (errorCarga) {
    return (
      <CursoShell moduloId={moduloId} pasoActivo={4} mostrarStepper={false}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-6">
          <AlertTriangle className="h-10 w-10 text-[#C83E00]" aria-hidden="true" />
          <h1 className="type-h2 text-[#1E1E1E]">Servicio de evaluación no disponible</h1>
          <p className="type-body text-[#3D3D3D] max-w-md">{errorCarga}</p>
          <Link
            href="/dashboard"
            className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75]"
          >
            Volver al curso
          </Link>
        </div>
      </CursoShell>
    );
  }

  if (!cuestionario || cuestionario.preguntas.length === 0) {
    return (
      <CursoShell moduloId={moduloId} pasoActivo={4} mostrarStepper={false}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-6">
          <Lock className="h-10 w-10 text-[#8A5300]" aria-hidden="true" />
          <h1 className="type-h2 text-[#1E1E1E]">Cuestionario aún no habilitado</h1>
          <p className="type-body text-[#3D3D3D] max-w-lg">
            Completa primero las lecciones y el simulador ético de este módulo para desbloquear su
            evaluación teórica.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={`/modulos/${moduloId}/leccion`}
              className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E4B8F] px-6 text-white hover:bg-[#323D75]"
            >
              Ir a Lecciones
            </Link>
            <Link
              href={`/modulos/${moduloId}/simulador`}
              className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[#3B3485] bg-white px-6 text-[#3E4B8F] hover:bg-[#EAEAF1]"
            >
              Ir al Simulador
            </Link>
          </div>
        </div>
      </CursoShell>
    );
  }

  const preguntas = cuestionario.preguntas;
  const totalPreguntas = preguntas.length;
  const preguntaActual = preguntas[indicePregunta] || preguntas[0];
  const opcionActualSeleccionada = respuestas[preguntaActual.id];
  const esUltimaPregunta = indicePregunta === totalPreguntas - 1;

  const seleccionarOpcion = (preguntaId: string, opcionId: string) => {
    if (resultado) return;
    setRespuestas((prev) => ({ ...prev, [preguntaId]: opcionId }));
  };

  const handleSiguienteOEnviar = async () => {
    if (!opcionActualSeleccionada) {
      toast.warning("Selecciona una opción para continuar.");
      return;
    }

    if (!esUltimaPregunta) {
      setIndicePregunta((prev) => prev + 1);
      return;
    }

    if (Object.keys(respuestas).length < totalPreguntas) {
      toast.warning("Responde todas las preguntas antes de enviar tu intento.");
      return;
    }

    setEnviando(true);
    try {
      const intentoGuardado = await modulosService.registrarIntentoCuestionario({
        cuestionarioId: cuestionario.id,
        moduloId,
        version: cuestionario.version,
        solicitudId,
        usuarioId: usuario?.id || "",
        respuestasUsuario: respuestas
      });

      setResultado(intentoGuardado);
      await recargarProgreso();

      if (intentoGuardado.aprobado) {
        toast.success(`¡Aprobaste con ${intentoGuardado.calificacion}%!`);
      } else {
        toast.error(
          `Obtuviste ${intentoGuardado.calificacion}%. Necesitas mínimo ${cuestionario.calificacionMinimaAprobatoria}% (RN-03).`
        );
      }
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error ? err.message : "No se pudo registrar el cuestionario.";
      toast.error(mensaje);
    } finally {
      setEnviando(false);
    }
  };

  const reiniciar = () => {
    setIndicePregunta(0);
    setRespuestas({});
    setSolicitudId(generarSolicitudId());
    setResultado(null);
    setRevisando(false);
  };

  const porcentajeBarra = resultado
    ? 100
    : Math.round(((indicePregunta + 1) / totalPreguntas) * 100);

  return (
    <CursoShell moduloId={moduloId} pasoActivo={4} mostrarStepper={false}>
      <div className="flex-1 flex flex-col gap-8 px-1 md:px-6">
        {/* Barra de progreso */}
        <div className="space-y-2">
          <div
            role="progressbar"
            aria-valuenow={porcentajeBarra}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso del cuestionario"
            className="h-1.5 w-full rounded-full bg-[#EAEAF1] overflow-hidden"
          >
            <div
              style={{ width: `${porcentajeBarra}%` }}
              className="h-full bg-[#3B3485] transition-all duration-300"
            />
          </div>
          <p className="type-small text-[#595959]">
            {resultado
              ? `Resultados del cuestionario (${resultado.aciertos} de ${resultado.totalPreguntas} aciertos)`
              : `Pregunta ${indicePregunta + 1} de ${totalPreguntas}`}
          </p>
        </div>

        {/* VISTA RESULTADOS */}
        {resultado && !revisando && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 py-4 text-center">
            <div className="flex h-[200px] w-[200px] md:h-[220px] md:w-[220px] items-center justify-center rounded-full bg-[#3B3485]">
              <span className="type-hero text-[#FFF5EC]">{resultado.calificacion}%</span>
            </div>

            <h1 className="type-h1 text-[#3B3485]">
              {resultado.aprobado ? "¡Excelente trabajo!" : "Sigue practicando"}
            </h1>

            <p className="type-body-lectura max-w-[680px] text-[#3D3D3D]">
              {resultado.aprobado
                ? `¡Felicidades! Lograste ${resultado.aciertos} de ${resultado.totalPreguntas} aciertos y acreditaste esta evaluación.`
                : `Obtuviste ${resultado.aciertos} de ${resultado.totalPreguntas} aciertos. Necesitas al menos ${cuestionario.calificacionMinimaAprobatoria}% para aprobar este módulo (RN-03).`}
            </p>

            <div className="flex flex-col items-center gap-4 pt-2 w-full max-w-[300px]">
              <button
                type="button"
                onClick={() => setRevisando(true)}
                className="type-btn flex min-h-[52px] w-full items-center justify-center rounded-full border-2 border-[#3B3485] bg-white px-8 text-[#3E4B8F] hover:bg-[#EAEAF1] transition-colors cursor-pointer"
              >
                Revisar respuestas enviadas
              </button>

              {resultado.aprobado ? (
                <Link
                  href="/dashboard"
                  className="type-btn flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75] transition-colors"
                >
                  Finalizar
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={reiniciar}
                  className="type-btn flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-5 w-5" aria-hidden="true" />
                  <span>Reintentar</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* VISTA PREGUNTA ACTIVA */}
        {!resultado && (
          <div className="flex-1 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <h1 className="type-h1 text-[#1E1E1E]">Cuestionario</h1>
              <p className="type-body-lectura text-[#1E1E1E] text-left">
                {preguntaActual.enunciado}
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Opciones de respuesta"
              className="mx-auto w-full max-w-[800px] space-y-4"
            >
              {preguntaActual.opciones.map((opcion) => {
                const seleccionada = opcionActualSeleccionada === opcion.id;
                return (
                  <button
                    key={opcion.id}
                    type="button"
                    role="radio"
                    aria-checked={seleccionada}
                    onClick={() => seleccionarOpcion(preguntaActual.id, opcion.id)}
                    className={`flex w-full items-center gap-4 rounded-[16px] border-2 border-[#3B3485] p-5 text-left transition-colors cursor-pointer min-h-[56px] ${
                      seleccionada
                        ? "bg-[#F4F8FD] shadow-sm"
                        : "bg-white hover:bg-[#F4F8FD]/50"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#3B3485] ${
                        seleccionada ? "bg-[#3B3485]" : "bg-white"
                      }`}
                    >
                      {seleccionada && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
                    </span>
                    <span className="type-body font-semibold text-[#1E1E1E]">{opcion.texto}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              {indicePregunta > 0 && (
                <button
                  type="button"
                  disabled={enviando}
                  onClick={() => setIndicePregunta((prev) => prev - 1)}
                  className="type-btn flex min-h-[52px] items-center justify-center rounded-full border-2 border-[#3B3485] bg-white px-8 text-[#3E4B8F] hover:bg-[#EAEAF1] transition-colors cursor-pointer"
                >
                  Anterior
                </button>
              )}

              <button
                type="button"
                disabled={enviando || !opcionActualSeleccionada}
                onClick={handleSiguienteOEnviar}
                className="type-btn flex min-h-[52px] w-full max-w-[280px] items-center justify-center rounded-full bg-[#3B3485] px-10 text-white hover:bg-[#2E286E] transition-colors disabled:opacity-45 cursor-pointer"
              >
                {enviando
                  ? "Calificando..."
                  : esUltimaPregunta
                  ? "Enviar"
                  : "Siguiente"}
              </button>
            </div>
          </div>
        )}

        {/* MODO REVISIÓN DE RESPUESTAS */}
        {resultado && revisando && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="type-h2 text-[#1E1E1E]">
                Respuestas registradas ({resultado.aciertos}/{resultado.totalPreguntas} aciertos ·{" "}
                {resultado.calificacion}%)
              </h2>
              <button
                type="button"
                onClick={() => setRevisando(false)}
                className="type-small min-h-[44px] rounded-full border-2 border-[#3B3485] px-6 py-2 font-bold text-[#3E4B8F] hover:bg-[#EAEAF1] cursor-pointer"
              >
                Volver al resultado
              </button>
            </div>

            <div className="space-y-5">
              {preguntas.map((p, idx) => {
                const elegidaId = respuestas[p.id];
                const opcionElegida = p.opciones.find((o) => o.id === elegidaId);
                const tieneClaveLocal = Boolean(p.opcionCorrectaId);
                const correcta = tieneClaveLocal && elegidaId === p.opcionCorrectaId;

                return (
                  <div
                    key={p.id}
                    className={`rounded-[20px] border-2 p-5 space-y-3 ${
                      !tieneClaveLocal
                        ? "border-[#D8D8D8] bg-[#F4F8FD]/40"
                        : correcta
                        ? "border-emerald-500 bg-emerald-50/30"
                        : "border-[#C83E00] bg-red-50/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="type-small font-bold uppercase text-[#3E4B8F]">
                        Pregunta {idx + 1}
                      </span>
                      {tieneClaveLocal &&
                        (correcta ? (
                          <span className="type-small inline-flex items-center gap-1 font-bold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Correcta
                          </span>
                        ) : (
                          <span className="type-small inline-flex items-center gap-1 font-bold text-[#C83E00]">
                            <XCircle className="h-4 w-4" aria-hidden="true" /> Incorrecta
                          </span>
                        ))}
                    </div>
                    <p className="type-body font-bold text-[#1E1E1E]">{p.enunciado}</p>
                    <p className="type-small text-[#3D3D3D] bg-white rounded-xl border border-[#D8D8D8] p-3">
                      <strong>Tu respuesta:</strong>{" "}
                      {opcionElegida ? opcionElegida.texto : "Sin selección"}
                    </p>
                    {p.explicacion && (
                      <p className="type-small text-[#1E1E1E] bg-[#FFECC2]/70 rounded-xl p-3">
                        <strong>Explicación:</strong> {p.explicacion}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </CursoShell>
  );
}
