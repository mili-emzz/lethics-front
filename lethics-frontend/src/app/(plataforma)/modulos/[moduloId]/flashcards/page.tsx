"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import { modulosService } from "@/services";
import { Flashcard } from "@/types";
import { CursoShell } from "@/components/layout/CursoShell";
import { Shuffle, ChevronLeft, ChevronRight, RotateCcw, Layers, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const COLORES_TARJETA = ["#F4F8FD", "#FEF5F8", "#E2F1F1"];

export default function FlashcardsPage({
  params
}: {
  params: Promise<{ moduloId: string }>;
}) {
  const { moduloId } = use(params);
  const { modulos } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const modulo = modulos.find((m) => m.id === moduloId) || null;
  const [tarjetas, setTarjetas] = useState<Flashcard[]>(modulo?.flashcards || []);
  const [cargandoMazo, setCargandoMazo] = useState(!modulo || modulo.flashcards.length === 0);
  const [errorMazo, setErrorMazo] = useState<string | null>(null);
  const [ordenIndices, setOrdenIndices] = useState<number[]>([]);
  const [indiceActual, setIndiceActual] = useState(0);
  const [estaVolteada, setEstaVolteada] = useState(false);

  useEffect(() => {
    let activo = true;
    async function cargarMazo() {
      if (modulo && modulo.flashcards.length > 0) {
        setTarjetas(modulo.flashcards);
        setErrorMazo(null);
        setCargandoMazo(false);
        return;
      }
      setCargandoMazo(true);
      setErrorMazo(null);
      try {
        const mazo = await modulosService.obtenerFlashcardsModulo(moduloId);
        if (activo) setTarjetas(mazo);
      } catch (err: unknown) {
        if (activo) {
          const msg = err instanceof Error ? err.message : "No se pudieron cargar las flashcards.";
          setErrorMazo(msg);
          toast.error(msg);
        }
      } finally {
        if (activo) setCargandoMazo(false);
      }
    }
    cargarMazo();
    return () => {
      activo = false;
    };
  }, [moduloId, modulo]);

  if (cargandoMazo) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          role="status"
          aria-label="Cargando flashcards"
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
        />
      </div>
    );
  }

  if (errorMazo) {
    return (
      <CursoShell moduloId={moduloId} pasoActivo={2}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-6">
          <AlertTriangle className="h-10 w-10 text-[#C83E00]" aria-hidden="true" />
          <h1 className="type-h2 text-[#1E1E1E]">Mazo no disponible</h1>
          <p className="type-body text-[#3D3D3D] max-w-md">{errorMazo}</p>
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

  if (tarjetas.length === 0) {
    return (
      <CursoShell moduloId={moduloId} pasoActivo={2}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-6">
          <Layers className="h-10 w-10 text-[#8A5300]" aria-hidden="true" />
          <h1 className="type-h2 text-[#1E1E1E]">Este módulo aún no tiene tarjetas publicadas</h1>
          <Link
            href={`/modulos/${moduloId}/simulador`}
            className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75]"
          >
            Continuar al Simulador Ético
          </Link>
        </div>
      </CursoShell>
    );
  }

  const total = tarjetas.length;
  const mazoActual =
    ordenIndices.length === total ? ordenIndices.map((i) => tarjetas[i]) : tarjetas;

  const tarjetaActual = mazoActual[indiceActual] || mazoActual[0];
  const colorReverso = COLORES_TARJETA[indiceActual % COLORES_TARJETA.length];

  const siguienteTarjeta = () => {
    setEstaVolteada(false);
    setIndiceActual((prev) => (prev + 1) % total);
  };

  const anteriorTarjeta = () => {
    setEstaVolteada(false);
    setIndiceActual((prev) => (prev - 1 + total) % total);
  };

  const barajarMazo = () => {
    setEstaVolteada(false);
    const indicesAleatorios = Array.from({ length: total }, (_, i) => i).sort(
      () => Math.random() - 0.5
    );
    setOrdenIndices(indicesAleatorios);
    setIndiceActual(0);
    toast.info("Mazo barajado al azar.");
  };

  return (
    <CursoShell moduloId={moduloId} pasoActivo={2}>
      <div className="flex-1 flex flex-col items-center justify-between gap-6 px-1 md:px-6">
        <div className="w-full flex flex-wrap items-center justify-between gap-4">
          <h1 className="type-h1 text-[#1E1E1E]">{modulo?.titulo || "Flashcards de repaso"}</h1>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={barajarMazo}
              className="type-small inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FFECC2] px-4 py-2 font-bold text-[#3E4B8F] hover:bg-[#FFDE97] transition-colors cursor-pointer"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              <span>Barajar</span>
            </button>
            <span
              aria-live="polite"
              className="type-small inline-flex min-h-[44px] items-center rounded-full bg-[#EAEAF1] px-4 py-2 font-bold text-[#3D3D3D]"
            >
              {indiceActual + 1} / {total}
            </span>
          </div>
        </div>

        {/* Mazo vertical apilado */}
        <div className="relative my-4 flex items-center justify-center perspective-1000">
          <div
            aria-hidden="true"
            className="absolute translate-x-[18px] translate-y-[18px] h-[390px] w-[272px] sm:h-[410px] sm:w-[290px] rounded-[18px] bg-[#EAEAF1] shadow-[0_4px_6px_rgba(0,0,0,0.1)]"
          />
          <div
            aria-hidden="true"
            className="absolute translate-x-[9px] translate-y-[9px] h-[390px] w-[272px] sm:h-[410px] sm:w-[290px] rounded-[18px] bg-[#EAEAF1] shadow-[0_4px_6px_rgba(0,0,0,0.1)]"
          />

          <motion.button
            type="button"
            onClick={() => setEstaVolteada(!estaVolteada)}
            aria-label={
              estaVolteada ? "Mostrar concepto de la tarjeta" : "Voltear flashcard para ver definición"
            }
            aria-pressed={estaVolteada}
            className="relative h-[390px] w-[272px] sm:h-[410px] sm:w-[290px] cursor-pointer rounded-[18px] text-left"
            animate={{
              rotateY: prefersReducedMotion ? 0 : estaVolteada ? 180 : 0
            }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.45 }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Cara frontal */}
            <div
              className={`absolute inset-0 flex flex-col justify-between rounded-[18px] bg-[#EAEAF1] p-6 shadow-[0_4px_6px_rgba(0,0,0,0.12)] backface-hidden ${
                estaVolteada && prefersReducedMotion ? "hidden" : "flex"
              }`}
            >
              <span className="type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
                {tarjetaActual.categoria}
              </span>
              <div className="my-auto text-center space-y-4 overflow-y-auto max-h-[260px]">
                <span aria-hidden="true" className="block text-5xl font-black text-[#1E1E1E]">
                  {tarjetaActual.pregunta.charAt(0).toUpperCase()}
                </span>
                <p className="type-h3 text-[#1E1E1E]">{tarjetaActual.pregunta}</p>
              </div>
              <span className="type-small text-center text-[#595959]">Toca para girar</span>
            </div>

            {/* Cara trasera */}
            <div
              className={`absolute inset-0 flex flex-col rounded-[18px] bg-white p-2.5 shadow-[0_4px_6px_rgba(0,0,0,0.12)] backface-hidden ${
                !estaVolteada && prefersReducedMotion ? "hidden" : "flex"
              }`}
              style={{
                transform: prefersReducedMotion ? "none" : "rotateY(180deg)"
              }}
            >
              <div
                style={{ backgroundColor: colorReverso }}
                className="flex flex-1 flex-col justify-between rounded-[14px] p-5"
              >
                <span className="type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
                  Definición
                </span>
                <p className="type-body my-auto font-medium text-[#1E1E1E] overflow-y-auto max-h-[270px]">
                  {tarjetaActual.respuesta}
                </p>
                <span className="type-small text-[#595959]">Toca para regresar</span>
              </div>
            </div>
          </motion.button>
        </div>

        {/* Controles inferiores */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={anteriorTarjeta}
            className="type-btn inline-flex min-h-[48px] items-center justify-center gap-1 rounded-full border-2 border-[#3B3485] bg-white px-5 text-[#3E4B8F] hover:bg-[#EAEAF1] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Anterior</span>
          </button>

          <button
            type="button"
            onClick={() => setEstaVolteada(!estaVolteada)}
            className="type-btn inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-[#FFECC2] px-5 text-[#8A5300] hover:bg-[#FFDE97] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Girar</span>
          </button>

          <button
            type="button"
            onClick={siguienteTarjeta}
            className="type-btn inline-flex min-h-[48px] items-center justify-center gap-1 rounded-full bg-[#3E4B8F] px-5 text-white hover:bg-[#323D75] transition-colors cursor-pointer"
          >
            <span>Siguiente</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </CursoShell>
  );
}
