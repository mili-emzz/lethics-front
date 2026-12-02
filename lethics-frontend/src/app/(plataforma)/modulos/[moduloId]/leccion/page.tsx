"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { modulosService } from "@/services";
import { BloqueLeccion, LeccionDetalle, LeccionResumen } from "@/types";
import { CursoShell } from "@/components/layout/CursoShell";
import { Save, CheckCircle2, ArrowRight, AlertTriangle, Info, Sparkles } from "lucide-react";
import { toast } from "sonner";

function RenderizadorBloque({
  bloque,
  moduloId,
  activo,
  onMarcarLectura
}: {
  bloque: BloqueLeccion;
  moduloId: string;
  activo: boolean;
  onMarcarLectura: () => void;
}) {
  if (bloque.tipo === "titulo") {
    return (
      <h2
        onClick={onMarcarLectura}
        className={`type-h2 pt-2 text-[#3E4B8F] transition-colors ${
          activo ? "underline decoration-[#FFB006] decoration-4 underline-offset-8" : ""
        }`}
      >
        {bloque.texto}
      </h2>
    );
  }

  if (bloque.tipo === "parrafo") {
    return (
      <p
        onClick={onMarcarLectura}
        className="type-body-lectura text-[#1E1E1E] text-left whitespace-pre-line"
      >
        {bloque.texto}
      </p>
    );
  }

  if (bloque.tipo === "lista" && bloque.items) {
    const ListaTag = bloque.ordenada ? "ol" : "ul";
    return (
      <ListaTag
        onClick={onMarcarLectura}
        className={`type-body-lectura pl-6 space-y-2 text-[#1E1E1E] ${
          bloque.ordenada ? "list-decimal" : "list-disc"
        }`}
      >
        {bloque.items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ListaTag>
    );
  }

  if (bloque.tipo === "tabla" && bloque.encabezados && bloque.filas) {
    return (
      <div
        onClick={onMarcarLectura}
        className="overflow-x-auto rounded-2xl border border-[#D8D8D8] bg-white"
      >
        <table className="w-full text-left type-small text-[#1E1E1E]">
          <thead className="bg-[#F4F8FD] border-b border-[#D8D8D8] font-bold text-[#3E4B8F]">
            <tr>
              {bloque.encabezados.map((enc, idx) => (
                <th key={idx} className="px-4 py-3">
                  {enc}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8D8D8]/60">
            {bloque.filas.map((fila, rIdx) => (
              <tr key={rIdx} className="hover:bg-[#FFF5EC]/40">
                {fila.map((celda, cIdx) => (
                  <td key={cIdx} className="px-4 py-3">
                    {celda}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (bloque.tipo === "destacado") {
    const estilosVariante =
      bloque.variante === "advertencia"
        ? "border-[#C83E00]/50 bg-[#FFF5EC] text-[#1E1E1E]"
        : bloque.variante === "ejemplo"
        ? "border-[#8A5300]/40 bg-[#FFECC2]/60 text-[#1E1E1E]"
        : "border-[#3E4B8F]/40 bg-[#F4F8FD] text-[#1E1E1E]";

    const etiqueta =
      bloque.variante === "advertencia"
        ? "Advertencia importante"
        : bloque.variante === "ejemplo"
        ? "Ejemplo práctico"
        : "Nota clave";

    return (
      <div
        onClick={onMarcarLectura}
        className={`rounded-2xl border-2 p-5 space-y-2 ${estilosVariante}`}
      >
        <div className="flex items-center gap-2 type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
          {bloque.variante === "advertencia" ? (
            <AlertTriangle className="h-4 w-4 text-[#C83E00]" aria-hidden="true" />
          ) : bloque.variante === "ejemplo" ? (
            <Sparkles className="h-4 w-4 text-[#8A5300]" aria-hidden="true" />
          ) : (
            <Info className="h-4 w-4 text-[#3E4B8F]" aria-hidden="true" />
          )}
          <span>{etiqueta}</span>
        </div>
        <p className="type-body text-[#1E1E1E] whitespace-pre-line">{bloque.texto}</p>
      </div>
    );
  }

  if (bloque.tipo === "recurso" && bloque.recurso) {
    const mapaRuta: Record<"flashcards" | "cuestionario" | "simulador", { ruta: string; nombre: string }> = {
      flashcards: {
        ruta: `/modulos/${moduloId}/flashcards`,
        nombre: "Practicar con el mazo de Flashcards"
      },
      simulador: {
        ruta: `/modulos/${moduloId}/simulador`,
        nombre: "Resolver el Simulador Ético del módulo"
      },
      cuestionario: {
        ruta: `/modulos/${moduloId}/cuestionario`,
        nombre: "Presentar el Cuestionario del módulo"
      }
    };

    const destino = mapaRuta[bloque.recurso];
    return (
      <div className="rounded-2xl border-2 border-[#3E4B8F] bg-[#F4F8FD] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
            Actividad vinculada
          </span>
          <p className="type-h3 text-[#1E1E1E]">{destino.nombre}</p>
          {bloque.operativo === false && (
            <p className="type-small text-[#8A5300]">
              Esta actividad se habilitará conforme avances en los requisitos del módulo.
            </p>
          )}
        </div>
        <Link
          href={destino.ruta}
          className="type-btn inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#3E4B8F] px-6 text-white hover:bg-[#323D75] transition-colors"
        >
          <span>Abrir actividad</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return null;
}

function ContenidoLeccion({ moduloId }: { moduloId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const leccionQueryId = searchParams.get("leccionId");

  const { modulos, recargarProgreso } = useApp();
  const modulo = modulos.find((m) => m.id === moduloId) || null;

  const [lecciones, setLecciones] = useState<LeccionResumen[]>([]);
  const [leccionDetalle, setLeccionDetalle] = useState<LeccionDetalle | null>(null);
  const [puntoActual, setPuntoActual] = useState<number>(0);
  const [cargandoLeccion, setCargandoLeccion] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refsBloques = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    let activo = true;
    async function cargarListaYActiva() {
      setCargandoLeccion(true);
      setErrorCarga(null);
      try {
        const lista = await modulosService.obtenerLeccionesModulo(moduloId);
        if (!activo) return;
        setLecciones(lista);

        if (lista.length === 0) {
          setLeccionDetalle(null);
          return;
        }

        const elegida =
          (leccionQueryId && lista.find((l) => l.id === leccionQueryId)) ||
          lista.find((l) => l.estado !== "completada") ||
          lista[0];

        const detalle = await modulosService.obtenerLeccionDetalle(moduloId, elegida.id);
        if (!activo) return;

        setLeccionDetalle(detalle);
        const posInicial = detalle.puntoActual ?? 0;
        setPuntoActual(posInicial);

        if (posInicial > 0) {
          setTimeout(() => {
            refsBloques.current[posInicial]?.scrollIntoView({
              behavior: "smooth",
              block: "center"
            });
          }, 150);
        }
      } catch (err: unknown) {
        if (!activo) return;
        setErrorCarga(
          err instanceof Error ? err.message : "No se pudo cargar el contenido de la lección."
        );
      } finally {
        if (activo) setCargandoLeccion(false);
      }
    }

    cargarListaYActiva();
    return () => {
      activo = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [moduloId, leccionQueryId]);

  const programarAutoguardado = useCallback(
    (leccionId: string, nuevoPunto: number) => {
      setPuntoActual(nuevoPunto);
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(async () => {
        setGuardando(true);
        try {
          await modulosService.guardarProgresoLeccion(leccionId, nuevoPunto);
        } catch {
          // Si no hay red, el servicio conserva respaldo en almacenamiento local (Regla 03)
        } finally {
          setGuardando(false);
        }
      }, 650);
    },
    []
  );

  const seleccionarLeccion = (id: string) => {
    router.push(`/modulos/${moduloId}/leccion?leccionId=${encodeURIComponent(id)}`);
  };

  if (cargandoLeccion) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          role="status"
          aria-label="Cargando lección"
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
        />
      </div>
    );
  }

  if (errorCarga || !leccionDetalle) {
    return (
      <CursoShell moduloId={moduloId} pasoActivo={1}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-6">
          <AlertTriangle className="h-10 w-10 text-[#C83E00]" aria-hidden="true" />
          <p className="type-h2 text-[#1E1E1E]">
            {errorCarga || "No hay lecciones disponibles en este módulo."}
          </p>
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

  const indiceLeccionActual = lecciones.findIndex((l) => l.id === leccionDetalle.id);
  const siguienteLeccion =
    indiceLeccionActual >= 0 && indiceLeccionActual < lecciones.length - 1
      ? lecciones[indiceLeccionActual + 1]
      : null;
  const anteriorLeccion =
    indiceLeccionActual > 0 ? lecciones[indiceLeccionActual - 1] : null;

  const recursoActividad = leccionDetalle.bloques.find(
    (b) => b.tipo === "recurso" && (b.recurso === "simulador" || b.recurso === "cuestionario")
  );

  const completarYContinuar = async () => {
    setGuardando(true);
    try {
      const ultimoIndice = Math.max(0, Math.min(19, leccionDetalle.bloques.length - 1));
      await modulosService.guardarProgresoLeccion(leccionDetalle.id, ultimoIndice).catch(() => undefined);

      const resultado = await modulosService.marcarLeccionCompletada(leccionDetalle.id);

      if (!resultado.completada && resultado.requiereActividad) {
        toast.info(
          resultado.mensaje ||
            `Esta lección se completa al enviar el ${resultado.requiereActividad} del módulo.`
        );
        router.push(`/modulos/${moduloId}/${resultado.requiereActividad}`);
        return;
      }

      await recargarProgreso();

      if (siguienteLeccion) {
        toast.success(`Lección ${leccionDetalle.orden} completada.`);
        seleccionarLeccion(siguienteLeccion.id);
      } else {
        toast.success("Lecciones del módulo completadas. Continuando a Flashcards.");
        router.push(`/modulos/${moduloId}/flashcards`);
      }
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error ? err.message : "No se pudo registrar la finalización de la lección.";
      toast.error(mensaje);
    } finally {
      setGuardando(false);
    }
  };

  const retroceder = () => {
    if (anteriorLeccion) {
      seleccionarLeccion(anteriorLeccion.id);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <CursoShell
      moduloId={moduloId}
      pasoActivo={1}
      onAnterior={retroceder}
      onSiguiente={completarYContinuar}
    >
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-start gap-8 lg:gap-10 px-1 md:px-6">
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Selector de lecciones del módulo + estado de autoguardado */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Lecciones del módulo">
              {lecciones.map((lec) => {
                const activa = lec.id === leccionDetalle.id;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    aria-current={activa ? "step" : undefined}
                    onClick={() => seleccionarLeccion(lec.id)}
                    title={lec.titulo}
                    className={`type-small inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-1.5 font-bold transition-colors cursor-pointer ${
                      activa
                        ? "bg-[#3E4B8F] text-white"
                        : lec.estado === "completada"
                        ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                        : "bg-[#FFF5EC] text-[#3E4B8F] hover:bg-[#FFECC2]"
                    }`}
                  >
                    <span>Lección {lec.orden}</span>
                    {lec.estado === "completada" && (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <span
              aria-live="polite"
              className="type-small inline-flex items-center gap-1.5 text-[#595959]"
            >
              <Save
                aria-hidden="true"
                className={`h-4 w-4 ${guardando ? "animate-pulse text-[#3E4B8F]" : "text-emerald-700"}`}
              />
              {guardando ? "Autoguardando..." : "Progreso sincronizado"}
            </span>
          </div>

          <div className="space-y-1">
            {modulo && (
              <span className="type-small font-bold uppercase tracking-wider text-[#8A5300]">
                Módulo {modulo.numero} · Lección {leccionDetalle.orden} de {lecciones.length}
              </span>
            )}
            <h1 className="type-h1 text-[#1E1E1E]">{leccionDetalle.titulo}</h1>
          </div>

          {/* Contenido estructurado de solo lectura (RN-07) con seguimiento por sección */}
          <article className="space-y-5">
            {leccionDetalle.bloques.map((bloque, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  refsBloques.current[idx] = el;
                }}
                onMouseEnter={() => {
                  if (idx > puntoActual) {
                    programarAutoguardado(leccionDetalle.id, idx);
                  }
                }}
              >
                <RenderizadorBloque
                  bloque={bloque}
                  moduloId={moduloId}
                  activo={idx === puntoActual && puntoActual > 0}
                  onMarcarLectura={() => programarAutoguardado(leccionDetalle.id, idx)}
                />
              </div>
            ))}
          </article>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            {recursoActividad?.recurso ? (
              <Link
                href={`/modulos/${moduloId}/${recursoActividad.recurso}`}
                className="type-btn inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75] transition-colors"
              >
                <span>
                  Ir al {recursoActividad.recurso === "simulador" ? "Simulador Ético" : "Cuestionario"}
                </span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={completarYContinuar}
                disabled={guardando}
                className="type-btn inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75] transition-colors cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>
                  {siguienteLeccion
                    ? `Completar y pasar a Lección ${siguienteLeccion.orden}`
                    : "Completar y pasar a Flashcards"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Ilustración de la lección */}
        <div className="lg:col-span-4 flex items-center justify-center lg:sticky lg:top-8">
          <Image
            src="/lumi-modulo.png"
            alt="Lumi, la luciérnaga de Lethics, sosteniendo una tableta con llaves de código en postura reflexiva mientras acompaña la lectura de la lección"
            width={504}
            height={362}
            className="w-full max-w-[420px] h-auto object-contain"
          />
        </div>
      </div>
    </CursoShell>
  );
}

export default function LeccionPage({
  params
}: {
  params: Promise<{ moduloId: string }>;
}) {
  const { moduloId } = use(params);

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div
            role="status"
            aria-label="Cargando lección"
            className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
          />
        </div>
      }
    >
      <ContenidoLeccion moduloId={moduloId} />
    </Suspense>
  );
}
