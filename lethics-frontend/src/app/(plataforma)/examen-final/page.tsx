"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { Tarjeta, Boton, Badge } from "@/components/ui";
import { cierreService } from "@/services";
import { ExamenFinal, IntentoExamenFinal } from "@/types";
import { MAX_INTENTOS_EXAMEN_FINAL } from "@/lib/rules";
import { generarSolicitudId } from "@/lib/utils";
import { Award, Lock, XCircle, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export default function ExamenFinalPage() {
  const { progreso, usuario, recargarProgreso } = useApp();

  const [examen, setExamen] = useState<ExamenFinal | null>(null);
  const [historialExamen, setHistorialExamen] = useState<IntentoExamenFinal[]>([]);
  const [cargandoInicial, setCargandoInicial] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [solicitudId, setSolicitudId] = useState<string>(() => generarSolicitudId());
  const [resultado, setResultado] = useState<IntentoExamenFinal | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [cargandoEnvio, setCargandoEnvio] = useState(false);

  const puedePresentar = progreso.todosModulosCompletados && progreso.proyectoEntregado;

  useEffect(() => {
    let activo = true;
    async function cargar() {
      if (!usuario) return;
      setCargandoInicial(true);
      setErrorCarga(null);
      try {
        const [ex, hist] = await Promise.all([
          cierreService.obtenerExamenFinal().catch((err: unknown) => {
            setErrorCarga(
              err instanceof Error ? err.message : "No fue posible consultar el examen final."
            );
            return null;
          }),
          cierreService.obtenerHistorialExamenFinal(usuario.id).catch(() => [])
        ]);
        if (!activo) return;
        setExamen(ex);
        setHistorialExamen(hist);
      } finally {
        if (activo) setCargandoInicial(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [usuario]);

  if (cargandoInicial) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          role="status"
          aria-label="Cargando examen final"
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
        />
      </div>
    );
  }

  // Candado estricto RN-05
  if (!puedePresentar) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Tarjeta fondoSuave="rosa" className="p-8 sm:p-12 text-center space-y-4 border-2 border-[#FF5E19]/40">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#C83E00] shadow-sm">
            <Lock className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="type-h1 text-[#1E1E1E]">Examen Final Bloqueado</h1>
          <p className="type-body text-[#3D3D3D] max-w-md mx-auto">
            Para presentar la evaluación integradora final, debes haber completado los 5 módulos
            formativos y entregado el Proyecto Final (Regla RN-05).
          </p>
          <div className="pt-2">
            <Link href="/proyecto-final">
              <Boton variant="primary" className="type-btn min-h-[48px]">
                Ir al Proyecto Final
              </Boton>
            </Link>
          </div>
        </Tarjeta>
      </div>
    );
  }

  const intentosUsados = historialExamen.length;
  const cuposAgotados = intentosUsados >= MAX_INTENTOS_EXAMEN_FINAL;
  const mejorIntento =
    historialExamen.length > 0
      ? [...historialExamen].sort((a, b) => b.calificacion - a.calificacion)[0]
      : null;

  if (!examen) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Tarjeta
          fondoSuave={mejorIntento?.aprobado ? "menta" : "rosa"}
          className="p-8 sm:p-12 text-center space-y-5 border-2 border-[#3E4B8F]/30"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            {mejorIntento?.aprobado ? (
              <Award className="h-9 w-9 text-emerald-700" aria-hidden="true" />
            ) : (
              <Lock className="h-9 w-9 text-[#8A5300]" aria-hidden="true" />
            )}
          </div>
          <h1 className="type-h1 text-[#1E1E1E]">
            {cuposAgotados
              ? "Has agotado los 3 intentos del Examen Final"
              : "Examen Final no disponible"}
          </h1>
          {errorCarga && !cuposAgotados && (
            <p className="type-body text-[#C83E00] max-w-md mx-auto">{errorCarga}</p>
          )}
          {mejorIntento && (
            <p className="type-body text-[#3D3D3D]">
              Mejor calificación registrada: <strong>{mejorIntento.calificacion}%</strong> (
              {mejorIntento.aciertos}/{mejorIntento.totalPreguntas} aciertos).
            </p>
          )}
          {historialExamen.length > 0 && (
            <div className="mx-auto max-w-md rounded-2xl border border-[#D8D8D8] bg-white p-4 text-left space-y-2">
              <p className="type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
                Tus intentos registrados ({historialExamen.length}/{MAX_INTENTOS_EXAMEN_FINAL})
              </p>
              <ul className="divide-y divide-[#D8D8D8]/60">
                {historialExamen.map((item, idx) => (
                  <li key={item.id} className="py-2 flex items-center justify-between type-small">
                    <span className="text-[#595959]">
                      Intento #{historialExamen.length - idx} ·{" "}
                      {new Date(item.fecha).toLocaleDateString("es-MX")}
                    </span>
                    <span
                      className={`font-bold ${
                        item.aprobado ? "text-emerald-700" : "text-[#C83E00]"
                      }`}
                    >
                      {item.calificacion}% ({item.aciertos}/{item.totalPreguntas})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="pt-2">
            <Link href="/historial">
              <Boton variant="primary" className="type-btn min-h-[48px]">
                Ver Historial de Intentos
              </Boton>
            </Link>
          </div>
        </Tarjeta>
      </div>
    );
  }

  const totalPreguntas = examen.preguntas.length;
  const respondidasCount = Object.keys(respuestas).length;
  const todasRespondidas = totalPreguntas > 0 && respondidasCount === totalPreguntas;

  const seleccionarOpcion = (preguntaId: string, opcionId: string) => {
    if (enviado) return;
    setRespuestas((prev) => ({ ...prev, [preguntaId]: opcionId }));
  };

  const enviarExamen = async () => {
    if (!todasRespondidas) {
      toast.warning("Por favor responde todas las preguntas del examen.");
      return;
    }

    setCargandoEnvio(true);
    try {
      const intento = await cierreService.registrarIntentoExamenFinal({
        evaluacionId: examen.id,
        version: examen.version,
        solicitudId,
        usuarioId: usuario?.id || "",
        respuestasUsuario: respuestas
      });

      setResultado(intento);
      setHistorialExamen((prev) => [intento, ...prev.filter((i) => i.id !== intento.id)]);
      setEnviado(true);
      await recargarProgreso();

      if (intento.aprobado) {
        toast.success(`¡Enhorabuena! Has acreditado el Examen Final con ${intento.calificacion}%.`);
      } else {
        toast.error(
          `Obtuviste ${intento.calificacion}%. Requiere mínimo ${examen.calificacionMinimaAprobatoria}% (RN-03).`
        );
      }
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : "Error al registrar el examen final.";
      toast.error(mensaje);
    } finally {
      setCargandoEnvio(false);
    }
  };

  const reiniciarExamen = () => {
    setRespuestas({});
    setSolicitudId(generarSolicitudId());
    setEnviado(false);
    setResultado(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* CABECERA */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="indigo" size="md">
            Acreditación General
          </Badge>
          <Badge variant="dorado" size="md">
            Mínimo {examen.calificacionMinimaAprobatoria}% · Intentos: {intentosUsados}/
            {MAX_INTENTOS_EXAMEN_FINAL}
          </Badge>
        </div>
        <h1 className="type-h1 text-[#1E1E1E]">{examen.titulo}</h1>
        <p className="type-body text-[#3D3D3D]">{examen.descripcion}</p>
      </div>

      {/* RESULTADO FINAL */}
      {enviado && resultado ? (
        <Tarjeta
          fondoSuave={resultado.aprobado ? "menta" : "rosa"}
          className="p-8 sm:p-12 text-center space-y-6 border-2 border-[#3E4B8F]/30"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-md">
            {resultado.aprobado ? (
              <Award className="h-10 w-10 text-emerald-700" aria-hidden="true" />
            ) : (
              <XCircle className="h-10 w-10 text-[#C83E00]" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-2">
            <h2 className="type-h2 text-[#1E1E1E]">
              {resultado.aprobado
                ? "¡Has Culminado el Curso de Ética en Software!"
                : "No se alcanzó el umbral aprobatorio"}
            </h2>
            <p className="type-body text-[#3D3D3D] max-w-md mx-auto">
              {resultado.aprobado
                ? "Tu acreditación y avance global han sido registrados satisfactoriamente."
                : cuposAgotados
                ? "Has utilizado el máximo de 3 intentos permitidos para esta evaluación."
                : "Repasa los conceptos clave en las flashcards e inténtalo nuevamente."}
            </p>
          </div>

          <div className="inline-flex flex-col items-center justify-center p-6 bg-white rounded-3xl border border-[#D8D8D8] min-w-[200px]">
            <span
              className={`type-hero ${
                resultado.aprobado ? "text-emerald-700" : "text-[#C83E00]"
              }`}
            >
              {resultado.calificacion}%
            </span>
            <span className="type-small font-semibold text-[#595959] mt-1">
              {resultado.aciertos} de {resultado.totalPreguntas} aciertos
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {!cuposAgotados && (
              <Boton
                variant="secondary"
                onClick={reiniciarExamen}
                className="type-btn min-h-[48px] gap-2 w-full sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>
                  Usar otro intento ({MAX_INTENTOS_EXAMEN_FINAL - intentosUsados} disponibles)
                </span>
              </Boton>
            )}
            <Link href="/historial" className="w-full sm:w-auto">
              <Boton variant="primary" className="type-btn min-h-[48px] w-full">
                Ver Historial de Intentos
              </Boton>
            </Link>
          </div>
        </Tarjeta>
      ) : (
        <div className="space-y-6">
          {examen.preguntas.map((pregunta, idx) => {
            const seleccionadaId = respuestas[pregunta.id];
            return (
              <Tarjeta
                key={pregunta.id}
                className="p-6 sm:p-8 bg-white border border-[#D8D8D8] space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
                    Reactivo {idx + 1} de {totalPreguntas}
                  </span>
                  {pregunta.moduloOrigenNumero && (
                    <Badge variant="crema" size="sm">
                      Módulo {pregunta.moduloOrigenNumero}
                    </Badge>
                  )}
                </div>

                <h2 className="type-h3 text-[#1E1E1E]">{pregunta.enunciado}</h2>

                <div
                  className="space-y-2.5 pt-2"
                  role="radiogroup"
                  aria-label={`Pregunta ${idx + 1}`}
                >
                  {pregunta.opciones.map((opcion) => {
                    const esSeleccionada = seleccionadaId === opcion.id;
                    return (
                      <button
                        key={opcion.id}
                        type="button"
                        role="radio"
                        aria-checked={esSeleccionada}
                        onClick={() => seleccionarOpcion(pregunta.id, opcion.id)}
                        className={`type-body w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3 min-h-[48px] cursor-pointer ${
                          esSeleccionada
                            ? "border-2 border-[#3E4B8F] bg-[#F4F8FD] text-[#3E4B8F] font-bold"
                            : "border-[#D8D8D8] bg-white text-[#1E1E1E] hover:bg-[#F4F8FD]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs mt-1"
                        >
                          {esSeleccionada ? "●" : ""}
                        </span>
                        <span>{opcion.texto}</span>
                      </button>
                    );
                  })}
                </div>
              </Tarjeta>
            );
          })}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#D8D8D8]/60">
            <span className="type-small font-semibold text-[#595959]">
              Respondidas: {respondidasCount} de {totalPreguntas}
            </span>

            <Boton
              size="lg"
              onClick={enviarExamen}
              cargando={cargandoEnvio}
              disabled={!todasRespondidas || cuposAgotados}
              className="type-btn min-h-[48px] w-full sm:w-auto gap-2 bg-[#3B3485] hover:bg-[#302a70]"
            >
              <span>Finalizar y Calificar Examen</span>
              <Award className="h-4 w-4" aria-hidden="true" />
            </Boton>
          </div>
        </div>
      )}
    </div>
  );
}
