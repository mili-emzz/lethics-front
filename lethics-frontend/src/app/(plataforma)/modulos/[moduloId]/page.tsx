"use client";

import React, { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useApp } from "@/context/AppContext";
import { CursoShell } from "@/components/layout/CursoShell";
import { BookOpen, Layers, Cpu, HelpCircle, CheckCircle2, ArrowRight, Lock, AlertTriangle } from "lucide-react";

export default function ModuloInfoPage({
  params
}: {
  params: Promise<{ moduloId: string }>;
}) {
  const { moduloId } = use(params);
  const { modulos, cargando } = useApp();

  const modulo = modulos.find((m) => m.id === moduloId) || null;

  if (cargando) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          role="status"
          aria-label="Cargando módulo"
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
        />
      </div>
    );
  }

  if (!modulo) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-[#C83E00] mx-auto" aria-hidden="true" />
        <h1 className="type-h1 text-[#1E1E1E]">Módulo no encontrado</h1>
        <p className="type-body text-[#3D3D3D]">
          El enlace del módulo no es válido o el recurso no está disponible.
        </p>
        <Link
          href="/dashboard"
          className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75]"
        >
          Volver al curso
        </Link>
      </div>
    );
  }

  if (modulo.estado === "bloqueado") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center space-y-4">
        <Lock className="h-12 w-12 text-[#8A5300] mx-auto" aria-hidden="true" />
        <h1 className="type-h1 text-[#1E1E1E]">Módulo {modulo.numero} bloqueado</h1>
        <p className="type-body text-[#3D3D3D]">
          Completa el módulo anterior y aprueba su cuestionario con al menos 70% para desbloquear
          este contenido.
        </p>
        <Link
          href="/dashboard"
          className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75]"
        >
          Volver al curso
        </Link>
      </div>
    );
  }

  return (
    <CursoShell moduloId={modulo.id} pasoActivo={1} mostrarStepper={false}>
      <div className="flex-1 flex flex-col justify-between gap-8 px-1 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-7 space-y-5">
            <span className="type-small inline-flex rounded-full bg-[#FFECC2] px-4 py-1.5 font-bold text-[#8A5300]">
              Módulo {modulo.numero} · {modulo.duracionHoras} horas
            </span>
            <h1 className="type-h1 text-[#1E1E1E]">{modulo.titulo}</h1>
            <p className="type-body-lectura text-[#3D3D3D] text-left">
              {modulo.descripcion}
            </p>
            <div className="space-y-2.5 pt-2">
              <h2 className="type-h3 text-[#3E4B8F]">Objetivos de aprendizaje</h2>
              <ul className="space-y-2 type-body text-[#3D3D3D]">
                {modulo.objetivos.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="h-5 w-5 text-[#8A5300] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Ilustración del módulo */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <Image
              src="/lumi-modulo.png"
              alt={`Lumi, la luciérnaga de Lethics, reflexionando con una tableta de código rodeada de símbolos de seguridad, empatía y tecnología en el módulo ${modulo.numero}`}
              width={504}
              height={362}
              className="w-full max-w-[440px] h-auto object-contain"
            />
          </div>
        </div>

        {/* Actividades del módulo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          <Link
            href={`/modulos/${modulo.id}/leccion`}
            className="flex flex-col justify-between gap-3 rounded-[24px] border border-[#D8D8D8] bg-white p-5 shadow-[0_4px_2px_#AFD6F6] hover:bg-[#F4F8FD]/50 transition-colors"
          >
            <BookOpen className="h-7 w-7 text-[#3E4B8F]" aria-hidden="true" />
            <div>
              <p className="type-h3 text-[#3E4B8F]">1. Lección</p>
              <p className="type-small text-[#595959]">Lectura guiada con autoguardado</p>
            </div>
            <span className="type-small inline-flex items-center gap-1 font-bold text-[#3E4B8F]">
              Abrir <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href={`/modulos/${modulo.id}/flashcards`}
            className="flex flex-col justify-between gap-3 rounded-[24px] border border-[#D8D8D8] bg-white p-5 shadow-[0_4px_2px_#FFEBC2] hover:bg-[#FFF5EC]/60 transition-colors"
          >
            <Layers className="h-7 w-7 text-[#8A5300]" aria-hidden="true" />
            <div>
              <p className="type-h3 text-[#3E4B8F]">2. Flashcards</p>
              <p className="type-small text-[#595959]">
                {modulo.flashcards.length} tarjetas interactivas
              </p>
            </div>
            <span className="type-small inline-flex items-center gap-1 font-bold text-[#3E4B8F]">
              Practicar <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href={`/modulos/${modulo.id}/simulador`}
            className="flex flex-col justify-between gap-3 rounded-[24px] border border-[#D8D8D8] bg-white p-5 shadow-[0_4px_2px_#AFD6F6] hover:bg-[#F4F8FD]/50 transition-colors"
          >
            <Cpu className="h-7 w-7 text-[#3E4B8F]" aria-hidden="true" />
            <div>
              <p className="type-h3 text-[#3E4B8F]">3. Simulador</p>
              <p className="type-small text-[#595959]">Caso ético con feedback IA</p>
            </div>
            <span className="type-small inline-flex items-center gap-1 font-bold text-[#3E4B8F]">
              Resolver <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href={`/modulos/${modulo.id}/cuestionario`}
            className="flex flex-col justify-between gap-3 rounded-[24px] border border-[#D8D8D8] bg-white p-5 shadow-[0_4px_2px_#FFEBC2] hover:bg-[#FFF5EC]/60 transition-colors"
          >
            <HelpCircle className="h-7 w-7 text-[#3B3485]" aria-hidden="true" />
            <div>
              <p className="type-h3 text-[#3E4B8F]">4. Cuestionario</p>
              <p className="type-small text-[#595959]">Evaluación mínima del 70%</p>
            </div>
            <span className="type-small inline-flex items-center gap-1 font-bold text-[#3E4B8F]">
              Iniciar <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </CursoShell>
  );
}
