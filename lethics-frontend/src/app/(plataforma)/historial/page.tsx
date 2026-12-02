"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { Tarjeta, Badge } from "@/components/ui";
import { modulosService } from "@/services";
import { OrdenHistorialEvaluaciones } from "@/services/contracts";
import { IntentoCuestionario } from "@/types";
import { formatearFechaCorta } from "@/lib/utils";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import { CheckCircle2, XCircle, TrendingUp, Filter, ArrowUpDown, RotateCcw } from "lucide-react";

export default function HistorialPage() {
  const { usuario, modulos } = useApp();

  const [intentos, setIntentos] = useState<IntentoCuestionario[]>([]);
  const [filtroModulo, setFiltroModulo] = useState<string>("todos");
  const [orden, setOrden] = useState<OrdenHistorialEvaluaciones>("fecha_desc");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    async function cargarHistorial() {
      if (!usuario) return;
      setCargando(true);
      try {
        const hist = await modulosService.obtenerHistorialIntentos(usuario.id, {
          moduloId: filtroModulo === "todos" || filtroModulo === "examen_final" ? undefined : filtroModulo,
          orden
        });
        if (activo) setIntentos(hist);
      } catch {
        if (activo) setIntentos([]);
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargarHistorial();
    return () => {
      activo = false;
    };
  }, [usuario, filtroModulo, orden]);

  const intentosFiltrados =
    filtroModulo === "examen_final"
      ? intentos.filter((i) => i.moduloId === null)
      : intentos;

  const datosGrafica = [...intentosFiltrados]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((item, index) => ({
      intento: `#${index + 1}`,
      fecha: formatearFechaCorta(item.fecha),
      calificacion: item.calificacion
    }));

  const obtenerEtiquetaEvaluacion = (moduloId: string | null): string => {
    if (!moduloId) return "Examen Final Integrador";
    const mod = modulos.find((m) => m.id === moduloId);
    return mod ? `Módulo ${mod.numero}: ${mod.titulo}` : "Cuestionario de Módulo";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* CABECERA */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="indigo" size="md">
              Trazabilidad Continua
            </Badge>
          </div>
          <h1 className="type-h1 text-[#1E1E1E]">
            Historial de Intentos y Curva de Aprendizaje
          </h1>
          <p className="type-body text-[#3D3D3D]">
            Consulta el registro histórico de todas tus evaluaciones y el progreso de tus calificaciones.
          </p>
        </div>

        {/* FILTROS POR MÓDULO Y ORDEN */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#3E4B8F]" aria-hidden="true" />
            <label htmlFor="filtro-modulo-historial" className="sr-only">
              Filtrar por módulo
            </label>
            <select
              id="filtro-modulo-historial"
              value={filtroModulo}
              onChange={(e) => setFiltroModulo(e.target.value)}
              className="type-small min-h-[44px] rounded-full border border-[#767676] bg-white px-4 py-2 font-semibold text-[#1E1E1E]"
            >
              <option value="todos">Todas las evaluaciones</option>
              {modulos.map((m) => (
                <option key={m.id} value={m.id}>
                  Módulo {m.numero}: {m.titulo.slice(0, 25)}
                </option>
              ))}
              <option value="examen_final">Examen Final Integrador</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-[#3E4B8F]" aria-hidden="true" />
            <label htmlFor="orden-historial" className="sr-only">
              Ordenar resultados
            </label>
            <select
              id="orden-historial"
              value={orden}
              onChange={(e) => setOrden(e.target.value as OrdenHistorialEvaluaciones)}
              className="type-small min-h-[44px] rounded-full border border-[#767676] bg-white px-4 py-2 font-semibold text-[#1E1E1E]"
            >
              <option value="fecha_desc">Más recientes primero</option>
              <option value="fecha_asc">Más antiguos primero</option>
              <option value="porcentaje_desc">Mayor calificación</option>
              <option value="porcentaje_asc">Menor calificación</option>
            </select>
          </div>

          {(filtroModulo !== "todos" || orden !== "fecha_desc") && (
            <button
              type="button"
              onClick={() => {
                setFiltroModulo("todos");
                setOrden("fecha_desc");
              }}
              className="type-small inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#3E4B8F] bg-white px-4 py-2 font-bold text-[#3E4B8F] hover:bg-[#F4F8FD] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpiar filtros</span>
            </button>
          )}
        </div>
      </div>

      {/* GRÁFICA DE CURVA DE APRENDIZAJE (RECHARTS) */}
      <Tarjeta className="p-6 sm:p-8 bg-white border border-[#D8D8D8] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-[#FFECC2] text-[#8A5300] flex items-center justify-center">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="type-h3 text-[#1E1E1E]">Curva de Desempeño</h2>
          </div>
          <span className="type-small text-[#595959]">Umbral mínimo: 70%</span>
        </div>

        <div className="h-64 sm:h-72 w-full pt-4">
          {cargando ? (
            <div className="flex h-full items-center justify-center">
              <div
                role="status"
                aria-label="Cargando historial"
                className="h-8 w-8 animate-spin rounded-full border-4 border-[#3E4B8F] border-t-transparent"
              />
            </div>
          ) : datosGrafica.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={datosGrafica}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAF1" />
                <XAxis dataKey="intento" stroke="#595959" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#595959" fontSize={12} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "0.75rem",
                    border: "1px solid #D8D8D8",
                    fontSize: "14px",
                    fontWeight: "600"
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="calificacion"
                  stroke="#3E4B8F"
                  strokeWidth={3}
                  dot={{ fill: "#FFB006", r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="type-body flex h-full items-center justify-center text-[#595959]">
              No hay evaluaciones registradas con el filtro actual.
            </div>
          )}
        </div>
      </Tarjeta>

      {/* TABLA CRONOLÓGICA / TARJETAS RESPONSIVAS EN MÓVIL */}
      <div className="space-y-4">
        <h2 className="type-h2 text-[#1E1E1E]">Registro Detallado</h2>

        {intentosFiltrados.length === 0 ? (
          <Tarjeta className="type-body p-8 text-center text-[#595959] bg-white">
            No se encontraron intentos para mostrar.
          </Tarjeta>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#D8D8D8] bg-white shadow-sm">
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left type-body text-[#1E1E1E]">
                <thead className="border-b border-[#D8D8D8] bg-[#F4F8FD] type-small uppercase tracking-wider text-[#595959]">
                  <tr>
                    <th className="px-6 py-3.5">Evaluación</th>
                    <th className="px-6 py-3.5">Fecha</th>
                    <th className="px-6 py-3.5">Aciertos</th>
                    <th className="px-6 py-3.5">Calificación</th>
                    <th className="px-6 py-3.5">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D8D8]/60">
                  {intentosFiltrados.map((intento) => (
                    <tr key={intento.id} className="hover:bg-[#FFF5EC]/40 transition-colors">
                      <td className="px-6 py-4 font-semibold text-[#1E1E1E]">
                        {obtenerEtiquetaEvaluacion(intento.moduloId)}
                      </td>
                      <td className="px-6 py-4 type-small text-[#595959]">
                        {formatearFechaCorta(intento.fecha)}
                      </td>
                      <td className="px-6 py-4 type-small font-medium">
                        {intento.aciertos} / {intento.totalPreguntas}
                      </td>
                      <td className="px-6 py-4 font-extrabold">
                        <span
                          className={
                            intento.aprobado ? "text-emerald-700" : "text-[#C83E00]"
                          }
                        >
                          {intento.calificacion}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {intento.aprobado ? (
                          <Badge variant="verde" size="sm">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Aprobado
                          </Badge>
                        ) : (
                          <Badge variant="rojo" size="sm">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" /> No acreditado
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[#D8D8D8]">
              {intentosFiltrados.map((intento) => (
                <div key={intento.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="type-small font-bold text-[#3E4B8F]">
                      {intento.moduloId ? "Cuestionario" : "Examen Final"}
                    </span>
                    <span className="type-small text-[#595959]">
                      {formatearFechaCorta(intento.fecha)}
                    </span>
                  </div>
                  <p className="type-body font-semibold text-[#1E1E1E]">
                    {obtenerEtiquetaEvaluacion(intento.moduloId)}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="type-small text-[#595959]">
                      Aciertos: {intento.aciertos}/{intento.totalPreguntas}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`type-body font-extrabold ${
                          intento.aprobado ? "text-emerald-700" : "text-[#C83E00]"
                        }`}
                      >
                        {intento.calificacion}%
                      </span>
                      {intento.aprobado ? (
                        <Badge variant="verde" size="sm">
                          Aprobado
                        </Badge>
                      ) : (
                        <Badge variant="rojo" size="sm">
                          Reprobado
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
