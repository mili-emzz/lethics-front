"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProyectoEntregaSchema, ProyectoEntregaFormData } from "@/lib/validations";
import { useApp } from "@/context/AppContext";
import { Tarjeta, Boton, Badge, Input } from "@/components/ui";
import { cierreService } from "@/services/mocks";
import { ProyectoEntrega } from "@/types";
import {
  UploadCloud,
  FileCheck2,
  Lock,
  ArrowRight,
  ExternalLink
} from "lucide-react";
import { toast } from "sonner";

export default function ProyectoFinalPage() {
  const { progreso, usuario, recargarProgreso } = useApp();

  const [entrega, setEntrega] = useState<ProyectoEntrega | null>(null);
  const [cargando, setCargando] = useState(false);
  const [nombreArchivo, setNombreArchivo] = useState<string>("");

  const puedeAcceder = progreso.todosModulosCompletados;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<ProyectoEntregaFormData>({
    resolver: zodResolver(ProyectoEntregaSchema),
    defaultValues: {
      titulo: "",
      descripcion: "",
      enlaceRepositorio: ""
    }
  });

  useEffect(() => {
    async function cargarEntrega() {
      if (usuario) {
        const existente = await cierreService.obtenerEntregaProyecto(usuario.id);
        if (existente) setEntrega(existente);
      }
    }
    cargarEntrega();
  }, [usuario]);

  const handleSimularArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNombreArchivo(file.name);
      setValue("archivoNombre", file.name);
      toast.info(`Archivo '${file.name}' adjuntado.`);
    }
  };

  const onSubmit = async (data: ProyectoEntregaFormData) => {
    if (!usuario) return;
    setCargando(true);
    try {
      const entregaRealizada = await cierreService.entregarProyecto({
        usuarioId: usuario.id,
        titulo: data.titulo,
        descripcion: data.descripcion,
        enlaceRepositorio: data.enlaceRepositorio || undefined,
        nombreArchivo: nombreArchivo || undefined,
        tamanoArchivoBytes: 1024 * 1024 * 2
      });
      setEntrega(entregaRealizada);
      await recargarProgreso();
      toast.success("¡Proyecto entregado con éxito! El Examen Final está habilitado (RN-05).");
    } catch {
      toast.error("Error al procesar la entrega.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* CABECERA */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="indigo" size="md">
            Cierre Práctico
          </Badge>
          <Badge variant="dorado" size="md">
            Regla RN-05
          </Badge>
        </div>
        <h1 className="type-h1 text-[#1E1E1E]">Proyecto Final Integrador</h1>
        <p className="type-body text-[#3D3D3D]">
          Diseña una auditoría ética y plan de remediación técnica para un sistema de software
          crítico aplicando los principios estudiados en los 5 módulos.
        </p>
      </div>

      {/* BLOQUEO SI NO ESTÁN LOS 5 MÓDULOS (RN-05) */}
      {!puedeAcceder ? (
        <Tarjeta fondoSuave="rosa" className="p-8 text-center space-y-4 border-2 border-[#FF5E19]/40">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#C83E00] shadow-sm">
            <Lock className="h-8 w-8" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="type-h2 text-[#1E1E1E]">
              Proyecto Bloqueado por Requisitos Previos
            </h2>
            <p className="type-body text-[#3D3D3D] max-w-md mx-auto">
              Por regla de acreditación (RN-05), debes haber aprobado el cuestionario y resuelto el
              simulador de los 5 módulos formativos.
            </p>
          </div>
          <div className="pt-2">
            <Link href="/dashboard">
              <Boton variant="primary" className="type-btn min-h-[48px]">
                Continuar con los módulos pendientes
              </Boton>
            </Link>
          </div>
        </Tarjeta>
      ) : entrega ? (
        <Tarjeta fondoSuave="menta" className="p-8 sm:p-10 border-2 border-emerald-400 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-sm">
                <FileCheck2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <Badge variant="verde" size="sm">
                  Entrega Acreditada
                </Badge>
                <h2 className="type-h2 text-[#1E1E1E] mt-1">{entrega.titulo}</h2>
              </div>
            </div>
            <span className="type-small text-[#595959]">
              {new Date(entrega.fechaEntrega).toLocaleDateString("es-MX")}
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#D8D8D8] space-y-3">
            <h3 className="type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
              Justificación y Memoria Técnica
            </h3>
            <p className="type-body text-[#3D3D3D] whitespace-pre-line">{entrega.descripcion}</p>
            {entrega.enlaceRepositorio && (
              <div className="pt-2">
                <a
                  href={entrega.enlaceRepositorio}
                  target="_blank"
                  rel="noreferrer"
                  className="type-small inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#3E4B8F] hover:underline"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>{entrega.enlaceRepositorio}</span>
                </a>
              </div>
            )}
          </div>

          {entrega.retroalimentacion && (
            <div className="type-small bg-emerald-50 border border-emerald-300 p-4 rounded-xl text-emerald-950 space-y-1">
              <strong>Dictamen de Aprobación: </strong>
              <span>{entrega.retroalimentacion}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link href="/examen-final">
              <Boton size="lg" className="type-btn min-h-[48px] gap-2 bg-emerald-700 hover:bg-emerald-800">
                <span>Presentar Examen Final</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Boton>
            </Link>
          </div>
        </Tarjeta>
      ) : (
        <Tarjeta className="p-6 sm:p-10 bg-white border border-[#D8D8D8] space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              etiqueta="Título del Proyecto"
              placeholder="Ej. Auditoría Ética y Remediación en Algoritmo de Otorgamiento Crediticio"
              error={errors.titulo?.message}
              {...register("titulo")}
            />

            <div className="space-y-1.5">
              <label htmlFor="proyecto-descripcion" className="type-label block text-[#1E1E1E]">
                Memoria Técnica y Justificación Ética
              </label>
              <textarea
                id="proyecto-descripcion"
                rows={5}
                placeholder="Describe el sistema auditado, los dilemas detectados (privacidad, sesgos, licencias o seguridad) y las salvaguardas implementadas..."
                className="type-body w-full rounded-2xl border border-[#767676] p-4 text-[#1E1E1E] placeholder:text-[#595959]"
                {...register("descripcion")}
              />
              {errors.descripcion && (
                <p className="type-small font-medium text-[#C83E00]">
                  {errors.descripcion.message}
                </p>
              )}
            </div>

            <Input
              etiqueta="Enlace al Repositorio (GitHub, GitLab, etc.)"
              placeholder="https://github.com/usuario/auditoria-etica-software"
              error={errors.enlaceRepositorio?.message}
              {...register("enlaceRepositorio")}
            />

            <div className="space-y-1.5">
              <label htmlFor="file-upload" className="type-label block text-[#1E1E1E]">
                Adjuntar Memoria o Archivo ZIP (Opcional si diste repo)
              </label>
              <div className="border-2 border-dashed border-[#767676] hover:border-[#3E4B8F] rounded-2xl p-6 text-center bg-[#F4F8FD]/40 transition-colors">
                <UploadCloud className="h-8 w-8 text-[#3E4B8F] mx-auto mb-2" aria-hidden="true" />
                <p className="type-small text-[#3D3D3D]">
                  {nombreArchivo ? (
                    <span className="font-bold text-emerald-700">Archivo: {nombreArchivo}</span>
                  ) : (
                    "Arrastra tu archivo aquí o haz clic para explorar (PDF o ZIP hasta 15MB)"
                  )}
                </p>
                <input
                  type="file"
                  accept=".pdf,.zip"
                  onChange={handleSimularArchivo}
                  className="sr-only"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="type-small mt-3 inline-flex min-h-[44px] items-center rounded-full bg-white px-5 py-2 font-bold text-[#3E4B8F] border border-[#3E4B8F] hover:bg-[#EAEAF1] cursor-pointer"
                >
                  Seleccionar archivo
                </label>
              </div>
            </div>

            <Boton
              type="submit"
              cargando={cargando}
              size="lg"
              className="type-btn min-h-[52px] w-full gap-2 shadow-md"
            >
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              <span>Enviar Proyecto para Dictamen</span>
            </Boton>
          </form>
        </Tarjeta>
      )}
    </div>
  );
}
