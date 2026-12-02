"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ProyectoEntregaSchema,
  ProyectoEntregaFormData,
  validarArchivoProyecto,
  HOSTS_EVIDENCIA_PERMITIDOS,
  MAX_FILE_SIZE
} from "@/lib/validations";
import { useApp } from "@/context/AppContext";
import { Tarjeta, Boton, Badge, Input } from "@/components/ui";
import { cierreService } from "@/services";
import { InstruccionesProyecto, ProyectoEntrega } from "@/types";
import { generarSolicitudId } from "@/lib/utils";
import { MAX_ENTREGAS_PROYECTO } from "@/lib/rules";
import {
  UploadCloud,
  FileCheck2,
  Lock,
  ArrowRight,
  ExternalLink,
  Download,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";

export default function ProyectoFinalPage() {
  const { progreso, usuario, recargarProgreso } = useApp();

  const [instrucciones, setInstrucciones] = useState<InstruccionesProyecto | null>(null);
  const [historialEntregas, setHistorialEntregas] = useState<ProyectoEntrega[]>([]);
  const [mostrarFormularioNueva, setMostrarFormularioNueva] = useState(false);

  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);
  const [claveInputArchivo, setClaveInputArchivo] = useState(0);
  const [solicitudId, setSolicitudId] = useState<string>(() => generarSolicitudId());
  const [ultimaHuellaEnvio, setUltimaHuellaEnvio] = useState<string>("");

  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [descargandoId, setDescargandoId] = useState<string | null>(null);

  const puedeAcceder = progreso.todosModulosCompletados || progreso.proyectoEntregado;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ProyectoEntregaFormData>({
    resolver: zodResolver(ProyectoEntregaSchema),
    defaultValues: {
      enlace1: "",
      enlace2: "",
      enlace3: ""
    }
  });

  useEffect(() => {
    let activo = true;
    async function cargarContextoProyecto() {
      if (!usuario) return;
      setCargandoDatos(true);
      try {
        const [inst, entregas] = await Promise.all([
          cierreService.obtenerInstruccionesProyecto().catch(() => null),
          cierreService.obtenerHistorialEntregasProyecto(usuario.id).catch(() => [])
        ]);
        if (!activo) return;
        setInstrucciones(inst);
        setHistorialEntregas(entregas);
      } finally {
        if (activo) setCargandoDatos(false);
      }
    }
    cargarContextoProyecto();
    return () => {
      activo = false;
    };
  }, [usuario]);

  const maxBytes = instrucciones?.politica?.maxArchivoBytes || MAX_FILE_SIZE;
  const maxEntregas = instrucciones?.politica?.maxEntregas || MAX_ENTREGAS_PROYECTO;
  const hostsPermitidos = instrucciones?.politica?.hostsEnlace || [...HOSTS_EVIDENCIA_PERMITIDOS];
  const entregaReciente = historialEntregas[0] || null;
  const cuposRestantes = Math.max(0, maxEntregas - historialEntregas.length);

  const limpiarFormularioProyecto = () => {
    reset({
      enlace1: "",
      enlace2: "",
      enlace3: ""
    });
    setArchivoSeleccionado(null);
    setErrorArchivo(null);
    setClaveInputArchivo((prev) => prev + 1);
  };

  const handleSeleccionarArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    const validacion = validarArchivoProyecto(file, maxBytes);
    if (!validacion.valido) {
      setArchivoSeleccionado(null);
      e.target.value = "";
      setErrorArchivo(validacion.motivo || "Archivo no válido.");
      toast.error(validacion.motivo || "Archivo no válido.");
      return;
    }

    setArchivoSeleccionado(file);
    setErrorArchivo(null);
    setSolicitudId(generarSolicitudId());
    toast.info(`Documento "${file.name}" listo para enviar.`);
  };

  const onSubmit = async (data: ProyectoEntregaFormData) => {
    if (!usuario) return;

    const validacionArchivo = validarArchivoProyecto(archivoSeleccionado, maxBytes);
    if (!validacionArchivo.valido || !archivoSeleccionado) {
      setErrorArchivo(validacionArchivo.motivo || "Adjunta tu documento PDF o DOCX.");
      return;
    }

    const documentoAEnviar = archivoSeleccionado;
    const enlaces = [data.enlace1, data.enlace2, data.enlace3]
      .map((e) => (e || "").trim())
      .filter((e) => e.length > 0);

    const huellaActual = `${documentoAEnviar.name}:${documentoAEnviar.size}:${enlaces.join("|")}`;
    const solicitudActual =
      ultimaHuellaEnvio && ultimaHuellaEnvio !== huellaActual
        ? generarSolicitudId()
        : solicitudId;

    if (solicitudActual !== solicitudId) {
      setSolicitudId(solicitudActual);
    }
    setUltimaHuellaEnvio(huellaActual);

    setEnviando(true);
    limpiarFormularioProyecto();
    try {
      const nueva = await cierreService.entregarProyecto({
        usuarioId: usuario.id,
        solicitudId: solicitudActual,
        documento: documentoAEnviar,
        enlaces
      });

      setHistorialEntregas((prev) => [nueva, ...prev.filter((item) => item.id !== nueva.id)]);
      setMostrarFormularioNueva(false);
      setUltimaHuellaEnvio("");
      setSolicitudId(generarSolicitudId());
      await recargarProgreso();
      toast.success("¡Proyecto entregado con éxito! El Examen Final está habilitado.");
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : "Error al procesar la entrega.";
      toast.error(mensaje);
    } finally {
      setEnviando(false);
    }
  };

  const handleDescargar = async (entregaId: string) => {
    setDescargandoId(entregaId);
    try {
      const { blob, nombreSugerido } = await cierreService.descargarDocumentoProyecto(entregaId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nombreSugerido;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      const mensaje =
        err instanceof Error ? err.message : "No se pudo descargar el documento.";
      toast.error(mensaje);
    } finally {
      setDescargandoId(null);
    }
  };

  if (cargandoDatos) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          role="status"
          aria-label="Cargando proyecto final"
          className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* CABECERA */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="indigo" size="md">
            Cierre Práctico
          </Badge>
          <Badge variant="dorado" size="md">
            Entregas: {historialEntregas.length}/{maxEntregas}
          </Badge>
        </div>
        <h1 className="type-h1 text-[#1E1E1E]">Proyecto Final Integrador</h1>
        <p className="type-body text-[#3D3D3D] whitespace-pre-line">
          {instrucciones?.instrucciones ||
            "Diseña una auditoría ética y plan de remediación técnica para un sistema de software crítico aplicando los principios estudiados en los 5 módulos."}
        </p>
        {instrucciones?.requisitos && instrucciones.requisitos.length > 0 && (
          <ul className="list-disc pl-6 type-small text-[#3D3D3D] space-y-1 pt-1">
            {instrucciones.requisitos.map((req, idx) => (
              <li key={idx}>{req}</li>
            ))}
          </ul>
        )}
      </div>

      {/* BLOQUEO SI NO ESTÁN LOS 5 MÓDULOS */}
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
              Debes haber completado y aprobado los 5 módulos formativos antes de enviar tu entrega
              final.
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
      ) : entregaReciente && !mostrarFormularioNueva ? (
        <Tarjeta fondoSuave="menta" className="p-8 sm:p-10 border-2 border-emerald-400 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-sm">
                <FileCheck2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <Badge variant="verde" size="sm">
                  Entrega Registrada ({historialEntregas.length} de {maxEntregas})
                </Badge>
                <h2 className="type-h2 text-[#1E1E1E] mt-1">{entregaReciente.titulo}</h2>
              </div>
            </div>
            <span className="type-small text-[#595959]">
              {new Date(entregaReciente.fechaEntrega).toLocaleDateString("es-MX")}
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#D8D8D8] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="type-small font-bold uppercase tracking-wider text-[#3E4B8F]">
                  Documento verificado
                </h3>
                <p className="type-body text-[#1E1E1E] font-semibold">
                  {entregaReciente.nombreArchivo || entregaReciente.titulo}
                  {entregaReciente.tamanoArchivoBytes
                    ? ` (${(entregaReciente.tamanoArchivoBytes / 1024).toFixed(1)} KB)`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDescargar(entregaReciente.id)}
                disabled={descargandoId === entregaReciente.id}
                className="type-small inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#3E4B8F] bg-[#F4F8FD] px-4 py-2 font-bold text-[#3E4B8F] hover:bg-[#EAEAF1] cursor-pointer disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>
                  {descargandoId === entregaReciente.id ? "Descargando..." : "Descargar archivo"}
                </span>
              </button>
            </div>

            {entregaReciente.enlaces && entregaReciente.enlaces.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[#D8D8D8]/60">
                <h4 className="type-small font-bold text-[#595959]">Enlaces de evidencia:</h4>
                <ul className="space-y-1">
                  {entregaReciente.enlaces.map((url, idx) => (
                    <li key={idx}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="type-small inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[#3E4B8F] hover:underline break-all"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{url}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {cuposRestantes > 0 ? (
              <button
                type="button"
                onClick={() => {
                  limpiarFormularioProyecto();
                  setMostrarFormularioNueva(true);
                }}
                className="type-btn inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#3E4B8F] bg-white px-6 text-[#3E4B8F] hover:bg-[#EAEAF1] cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Subir nueva entrega ({cuposRestantes} restantes)</span>
              </button>
            ) : (
              <span className="type-small text-[#595959]">
                Has utilizado el máximo de {maxEntregas} entregas permitidas.
              </span>
            )}

            <Link href="/examen-final">
              <Boton
                size="lg"
                className="type-btn min-h-[48px] gap-2 bg-emerald-700 hover:bg-emerald-800"
              >
                <span>Presentar Examen Final</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Boton>
            </Link>
          </div>
        </Tarjeta>
      ) : (
        <Tarjeta className="p-6 sm:p-10 bg-white border border-[#D8D8D8] space-y-6">
          <div className="rounded-2xl bg-[#F4F8FD] border border-[#AED5F6] p-4 space-y-1">
            <p className="type-small font-bold text-[#3E4B8F]">Política oficial de entrega:</p>
            <p className="type-small text-[#3D3D3D]">
              1 documento obligatorio en formato <strong>PDF o DOCX</strong> (máximo{" "}
              {(maxBytes / 1_000_000).toFixed(0)} MB) y hasta <strong>3 enlaces HTTPS</strong>{" "}
              opcionales únicamente de: {hostsPermitidos.join(", ")}.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-1.5">
              <label htmlFor="file-upload" className="type-label block text-[#1E1E1E]">
                Documento del Proyecto (PDF o DOCX obligatorio) *
              </label>
              <div className="border-2 border-dashed border-[#767676] hover:border-[#3E4B8F] rounded-2xl p-6 text-center bg-[#F4F8FD]/40 transition-colors">
                <UploadCloud className="h-8 w-8 text-[#3E4B8F] mx-auto mb-2" aria-hidden="true" />
                <p className="type-small text-[#3D3D3D]">
                  {archivoSeleccionado ? (
                    <span className="font-bold text-emerald-700">
                      Archivo seleccionado: {archivoSeleccionado.name} (
                      {(archivoSeleccionado.size / 1024).toFixed(1)} KB)
                    </span>
                  ) : (
                    `Selecciona un archivo .pdf o .docx de hasta ${(maxBytes / 1_000_000).toFixed(0)} MB`
                  )}
                </p>
                <input
                  key={claveInputArchivo}
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleSeleccionarArchivo}
                  className="sr-only"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="type-small mt-3 inline-flex min-h-[44px] items-center rounded-full bg-white px-5 py-2 font-bold text-[#3E4B8F] border border-[#3E4B8F] hover:bg-[#EAEAF1] cursor-pointer"
                >
                  Seleccionar documento
                </label>
              </div>
              {errorArchivo && (
                <p className="type-small font-medium text-[#C83E00]">{errorArchivo}</p>
              )}
            </div>

            <div className="space-y-4">
              <p className="type-label text-[#1E1E1E]">
                Enlaces adicionales de evidencia (Opcionales, máximo 3)
              </p>

              <Input
                etiqueta="Enlace 1 (GitHub, Drive, Docs o YouTube)"
                placeholder="https://github.com/organizacion/proyecto"
                error={errors.enlace1?.message}
                {...register("enlace1")}
              />

              <Input
                etiqueta="Enlace 2 (Opcional)"
                placeholder="https://docs.google.com/document/d/..."
                error={errors.enlace2?.message}
                {...register("enlace2")}
              />

              <Input
                etiqueta="Enlace 3 (Opcional)"
                placeholder="https://youtu.be/..."
                error={errors.enlace3?.message}
                {...register("enlace3")}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {entregaReciente && (
                <button
                  type="button"
                  onClick={() => {
                    limpiarFormularioProyecto();
                    setMostrarFormularioNueva(false);
                  }}
                  className="type-btn min-h-[52px] rounded-full border-2 border-[#3E4B8F] bg-white px-6 text-[#3E4B8F] hover:bg-[#EAEAF1] cursor-pointer"
                >
                  Cancelar
                </button>
              )}

              <Boton
                type="submit"
                cargando={enviando}
                size="lg"
                className="type-btn min-h-[52px] flex-1 gap-2 shadow-md"
              >
                <UploadCloud className="h-4 w-4" aria-hidden="true" />
                <span>Registrar Entrega del Proyecto</span>
              </Boton>
            </div>
          </form>
        </Tarjeta>
      )}
    </div>
  );
}
