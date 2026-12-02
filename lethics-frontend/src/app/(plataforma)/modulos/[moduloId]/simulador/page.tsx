"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SimuladorRespuestaSchema, SimuladorRespuestaFormData } from "@/lib/validations";
import { useApp } from "@/context/AppContext";
import { modulosService } from "@/services";
import { ApiError } from "@/services/api/httpClient";
import { SimuladorCaso, SimuladorRetroalimentacion } from "@/types";
import { CursoShell } from "@/components/layout/CursoShell";
import { Pending } from "@/components/ui/pending";
import { Sparkles, ArrowRight, RotateCcw, AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function SimuladorPage({
  params
}: {
  params: Promise<{ moduloId: string }>;
}) {
  const { moduloId } = use(params);
  const { recargarProgreso } = useApp();

  const [caso, setCaso] = useState<SimuladorCaso | null>(null);
  const [cargandoCaso, setCargandoCaso] = useState(true);
  const [errorCaso, setErrorCaso] = useState<string | null>(null);

  const [respuestaIdGuardada, setRespuestaIdGuardada] = useState<string | null>(null);
  const [retroalimentacion, setRetroalimentacion] =
    useState<SimuladorRetroalimentacion | null>(null);
  const [incidenteIA, setIncidenteIA] = useState<string | null>(null);
  const [respuestaEnviada, setRespuestaEnviada] = useState("");
  const [analizando, setAnalizando] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm<SimuladorRespuestaFormData>({
    resolver: zodResolver(SimuladorRespuestaSchema),
    defaultValues: { textoRespuesta: "" }
  });

  const limpiarBorradorSimulador = () => {
    reset({ textoRespuesta: "" });
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(`lethics_borrador_sim_${moduloId}`);
    } catch {
      // Ignorar
    }
  };

  const guardarBorradorLocal = (valor: string) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(`lethics_borrador_sim_${moduloId}`, valor);
    } catch {
      // Ignorar
    }
  };

  useEffect(() => {
    let activo = true;
    async function cargarSimulador() {
      setCargandoCaso(true);
      setErrorCaso(null);
      try {
        const datos = await modulosService.obtenerSimuladorModulo(moduloId);
        if (!activo) return;
        setCaso(datos.caso);

        if (datos.ultimaRespuesta) {
          setRespuestaEnviada(datos.ultimaRespuesta.textoRespuesta);
          setRespuestaIdGuardada(datos.ultimaRespuesta.id || null);
          if (datos.ultimaRespuesta.retroalimentacionIA) {
            setRetroalimentacion(datos.ultimaRespuesta.retroalimentacionIA);
            reset({ textoRespuesta: "" });
          } else {
            // RF 7.5: conservar respuesta si quedó pendiente de retroalimentación de IA
            setValue("textoRespuesta", datos.ultimaRespuesta.textoRespuesta);
          }
        } else if (typeof window !== "undefined") {
          const borrador = window.localStorage.getItem(`lethics_borrador_sim_${moduloId}`);
          if (borrador) {
            setValue("textoRespuesta", borrador);
          }
        }
      } catch (err: unknown) {
        if (activo) {
          setErrorCaso(
            err instanceof Error ? err.message : "No se pudo cargar el caso del simulador ético."
          );
        }
      } finally {
        if (activo) setCargandoCaso(false);
      }
    }
    cargarSimulador();
    return () => {
      activo = false;
    };
  }, [moduloId, reset, setValue]);

  const onSubmit = async (data: SimuladorRespuestaFormData) => {
    if (!caso) return;
    setAnalizando(true);
    setIncidenteIA(null);
    try {
      const resultado = await modulosService.enviarRespuestaSimulador(
        moduloId,
        caso.id,
        data.textoRespuesta,
        caso.version
      );
      setRespuestaEnviada(data.textoRespuesta);
      setRespuestaIdGuardada(resultado.id || null);
      await recargarProgreso();

      if (resultado.retroalimentacionIA) {
        setRetroalimentacion(resultado.retroalimentacionIA);
        limpiarBorradorSimulador();
        toast.success("Análisis completado. Revisa la retroalimentación cualitativa de IA.");
      } else if (resultado.errorIA) {
        // RF 7.5 y Regla 02: conservar respuesta intacta e informar incidente con opción de reintento
        setIncidenteIA(resultado.errorIA);
        toast.warning("Tu decisión quedó registrada, pero el análisis de IA requiere reintento.");
      }
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 409) {
        const actualizado = await modulosService.obtenerSimuladorModulo(moduloId).catch(() => null);
        if (actualizado?.caso) {
          setCaso(actualizado.caso);
        }
        const avisoVersion =
          "El caso ético se actualizó a una nueva versión mientras escribías. Conservamos tu texto intacto para que lo revises y vuelvas a enviarlo.";
        setIncidenteIA(avisoVersion);
        toast.warning(avisoVersion);
      } else {
        const mensaje = err instanceof Error ? err.message : "Error al enviar tu postura ética.";
        setIncidenteIA(mensaje);
        toast.error(mensaje);
      }
    } finally {
      setAnalizando(false);
    }
  };

  const reintentarRetroalimentacionIA = async () => {
    if (!respuestaIdGuardada) return;
    setAnalizando(true);
    setIncidenteIA(null);
    try {
      const retro = await modulosService.solicitarRetroalimentacionSimulador(respuestaIdGuardada);
      setRetroalimentacion(retro);
      limpiarBorradorSimulador();
      toast.success("Retroalimentación cualitativa generada con éxito.");
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error
          ? err.message
          : "El servicio de IA continúa sin disponibilidad temporal.";
      setIncidenteIA(mensaje);
      toast.error(mensaje);
    } finally {
      setAnalizando(false);
    }
  };

  if (cargandoCaso) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          role="status"
          aria-label="Cargando simulador"
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
        />
      </div>
    );
  }

  if (errorCaso || !caso) {
    return (
      <CursoShell moduloId={moduloId} pasoActivo={3}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-6">
          <AlertTriangle className="h-10 w-10 text-[#C83E00]" aria-hidden="true" />
          <p className="type-h2 text-[#1E1E1E]">
            {errorCaso || "No hay casos de simulador disponibles en este módulo."}
          </p>
          <Link
            href={`/modulos/${moduloId}/leccion`}
            className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75]"
          >
            Volver a las lecciones
          </Link>
        </div>
      </CursoShell>
    );
  }

  return (
    <CursoShell moduloId={moduloId} pasoActivo={3}>
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 px-1 md:px-6">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {!retroalimentacion ? (
            <>
              <div className="space-y-2">
                <h1 className="type-h1 text-[#1E1E1E]">Simulador ético</h1>
                <h2 className="type-h3 text-[#3E4B8F]">{caso.titulo}</h2>
              </div>

              <div className="space-y-3 type-body-lectura text-[#1E1E1E] text-left">
                <p className="whitespace-pre-line">{caso.contexto}</p>
                {caso.dilema && (
                  <p className="font-semibold text-[#3E4B8F] whitespace-pre-line">{caso.dilema}</p>
                )}
              </div>

              {incidenteIA && (
                <div
                  role="alert"
                  className="rounded-[24px] border-2 border-[#C83E00] bg-[#FFF5EC] p-5 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className="h-6 w-6 text-[#C83E00] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="type-h3 text-[#1E1E1E]">
                        Servicio de retroalimentación temporalmente no disponible
                      </p>
                      <p className="type-small text-[#3D3D3D]">{incidenteIA}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {respuestaIdGuardada && (
                      <button
                        type="button"
                        disabled={analizando}
                        onClick={reintentarRetroalimentacionIA}
                        className="type-btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3E4B8F] px-6 text-white hover:bg-[#323D75] disabled:opacity-50 cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${analizando ? "animate-spin" : ""}`}
                          aria-hidden="true"
                        />
                        <span>Reintentar análisis de IA</span>
                      </button>
                    )}
                    {respuestaIdGuardada && (
                      <Link
                        href={`/modulos/${moduloId}/cuestionario`}
                        className="type-small inline-flex min-h-[44px] items-center font-bold text-[#3E4B8F] underline underline-offset-4"
                      >
                        Continuar al cuestionario
                      </Link>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="simulador-respuesta" className="type-label block text-[#1E1E1E]">
                    Tu respuesta fundamentada
                  </label>
                  <textarea
                    id="simulador-respuesta"
                    rows={5}
                    placeholder="Argumenta tu decisión ética identificando actores afectados, riesgos y principios aplicables..."
                    className="type-body w-full rounded-[24px] border border-[#767676] bg-white px-5 py-4 text-[#1E1E1E] placeholder:text-[#595959]"
                    {...register("textoRespuesta", {
                      onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        guardarBorradorLocal(e.target.value)
                    })}
                  />
                  {errors.textoRespuesta && (
                    <p className="type-small font-medium text-[#C83E00]">
                      {errors.textoRespuesta.message}
                    </p>
                  )}
                </div>

                <Pending isPending={analizando}>
                  <button
                    type="submit"
                    className="type-btn inline-flex min-h-[52px] w-full sm:w-[300px] items-center justify-center gap-2.5 rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75] transition-colors data-[pending]:opacity-65 data-[pending]:cursor-wait cursor-pointer"
                  >
                    <span>{analizando ? "Analizando..." : "Analizar respuesta"}</span>
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </button>
                </Pending>
              </form>
            </>
          ) : (
            <>
              <h1 className="type-h1 text-[#1E1E1E]">Retroalimentación cualitativa de IA</h1>

              <div className="rounded-[24px] border border-[#808080] bg-white p-6 space-y-3">
                <h2 className="type-h3 text-[#1E1E1E]">Tu respuesta</h2>
                <p className="type-body text-[#3D3D3D] whitespace-pre-line">{respuestaEnviada}</p>
              </div>

              <div className="rounded-[24px] border-2 border-[#3E4B8F] bg-[#F0F9FF] p-6 space-y-3">
                <h2 className="type-h3 text-[#3E4B8F]">Análisis ético y sugerencias</h2>
                {retroalimentacion.analisisTexto ? (
                  <p className="type-body text-[#1E1E1E] whitespace-pre-line">
                    {retroalimentacion.analisisTexto}
                  </p>
                ) : (
                  <>
                    <p className="type-body text-[#1E1E1E]">
                      {retroalimentacion.perspectivaEtica} {retroalimentacion.reflexionFinal}
                    </p>
                    <ul className="list-disc pl-5 type-body text-[#3D3D3D] space-y-1.5 pt-1">
                      {retroalimentacion.puntosFuertes.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                      {retroalimentacion.areasMejora.map((a, idx) => (
                        <li key={`m-${idx}`}>{a}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={`/modulos/${moduloId}/cuestionario`}
                  className="type-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75] transition-colors"
                >
                  <span>Ir al Cuestionario</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    limpiarBorradorSimulador();
                    setRetroalimentacion(null);
                    setIncidenteIA(null);
                  }}
                  className="type-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#3E4B8F] bg-white px-6 text-[#3E4B8F] hover:bg-[#EAEAF1] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Enviar nueva respuesta</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Ilustración del simulador */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <Image
            src="/lumi-modulo.png"
            alt="Lumi, la luciérnaga de Lethics, sosteniendo una tableta de código y pensando sobre el dilema ético junto a íconos de escudo, corazón y engrane"
            width={504}
            height={362}
            className="w-full max-w-[460px] h-auto object-contain"
          />
        </div>
      </div>
    </CursoShell>
  );
}
