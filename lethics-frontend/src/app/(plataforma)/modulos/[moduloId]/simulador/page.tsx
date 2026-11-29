"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SimuladorRespuestaSchema, SimuladorRespuestaFormData } from "@/lib/validations";
import { useApp } from "@/context/AppContext";
import { modulosService } from "@/services/mocks";
import { SimuladorRetroalimentacion } from "@/types";
import { CursoShell } from "@/components/layout/CursoShell";
import { Pending } from "@/components/ui/pending";
import { Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export default function SimuladorPage({
  params
}: {
  params: Promise<{ moduloId: string }>;
}) {
  const { moduloId } = use(params);
  const { modulos, recargarProgreso } = useApp();

  const modulo = modulos.find((m) => m.id === moduloId) || null;
  const [retroalimentacion, setRetroalimentacion] =
    useState<SimuladorRetroalimentacion | null>(null);
  const [respuestaEnviada, setRespuestaEnviada] = useState("");
  const [analizando, setAnalizando] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<SimuladorRespuestaFormData>({
    resolver: zodResolver(SimuladorRespuestaSchema),
    defaultValues: { textoRespuesta: "" }
  });

  if (!modulo) {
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

  const caso = modulo.simulador;

  const onSubmit = async (data: SimuladorRespuestaFormData) => {
    setAnalizando(true);
    try {
      const resultado = await modulosService.enviarRespuestaSimulador(
        modulo.id,
        caso.id,
        data.textoRespuesta
      );
      setRespuestaEnviada(data.textoRespuesta);
      setRetroalimentacion(resultado.retroalimentacionIA);
      await recargarProgreso();
      toast.success("Análisis completado. Revisa la retroalimentación cualitativa de IA.");
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : "Error al analizar respuesta.";
      toast.error(mensaje);
    } finally {
      setAnalizando(false);
    }
  };

  return (
    <CursoShell moduloId={modulo.id} pasoActivo={3}>
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 px-1 md:px-6">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {!retroalimentacion ? (
            <>
              <h1 className="type-h1 text-[#1E1E1E]">Simulador ético</h1>

              <p className="type-body-lectura text-[#1E1E1E] text-left">
                {caso.contexto} {caso.dilema}
                <br />
                ¿Qué harías en esa situación?
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="simulador-respuesta" className="type-label block text-[#1E1E1E]">
                    Tu respuesta fundamentada
                  </label>
                  <textarea
                    id="simulador-respuesta"
                    rows={5}
                    placeholder="Ingresa tu respuesta"
                    className="type-body w-full rounded-[24px] border border-[#767676] bg-white px-5 py-4 text-[#1E1E1E] placeholder:text-[#595959]"
                    {...register("textoRespuesta")}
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
              <h1 className="type-h1 text-[#1E1E1E]">Retroalimentación de IA</h1>

              <div className="rounded-[24px] border border-[#808080] bg-white p-6 space-y-3">
                <h2 className="type-h3 text-[#1E1E1E]">Tu respuesta</h2>
                <p className="type-body text-[#3D3D3D]">{respuestaEnviada}</p>
              </div>

              <div className="rounded-[24px] border-2 border-[#3E4B8F] bg-[#F0F9FF] p-6 space-y-3">
                <h2 className="type-h3 text-[#3E4B8F]">Retroalimentación y Sugerencias</h2>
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
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href={`/modulos/${modulo.id}/cuestionario`}
                  className="type-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#3E4B8F] px-8 text-white hover:bg-[#323D75] transition-colors"
                >
                  <span>Ir al Cuestionario</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setRetroalimentacion(null)}
                  className="type-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#3E4B8F] bg-white px-6 text-[#3E4B8F] hover:bg-[#EAEAF1] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Editar respuesta</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Espacio en blanco reservado para ilustración */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="w-full max-w-[460px] aspect-[504/362] rounded-[24px] bg-white border-2 border-dashed border-[#D8D8D8]"
          />
        </div>
      </div>
    </CursoShell>
  );
}
