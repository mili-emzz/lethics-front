"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Usuario, Modulo, ProgresoGlobal, TamanoLetra } from "@/types";
import { authService, modulosService, progresoService } from "@/services";

const CLAVE_TAMANO_LETRA = "lethics_tamano_letra";
const TAMANOS_VALIDOS: readonly TamanoLetra[] = ["pequeno", "normal", "grande", "extra"];

function esTamanoLetraValido(valor: string | null): valor is TamanoLetra {
  return valor !== null && (TAMANOS_VALIDOS as readonly string[]).includes(valor);
}

interface AppContextType {
  usuario: Usuario | null;
  modulos: Modulo[];
  progreso: ProgresoGlobal;
  cargando: boolean;
  errorCurso: string | null;
  tamanoLetra: TamanoLetra;
  cambiarTamanoLetra: (nuevo: TamanoLetra) => void;
  recargarProgreso: () => Promise<void>;
  iniciarSesionUsuario: (correo: string, contrasena: string) => Promise<Usuario>;
  cerrarSesionUsuario: () => Promise<void>;
  incrementarRacha: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const PROGRESO_DEFECTO: ProgresoGlobal = {
  porcentajeCompletado: 0,
  leccionesCompletadas: 0,
  totalLecciones: 50,
  modulosCompletados: 0,
  totalModulos: 5,
  todosModulosCompletados: false,
  proyectoEntregado: false,
  examenFinalAprobado: false,
  rachaDias: 0
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [progreso, setProgreso] = useState<ProgresoGlobal>(PROGRESO_DEFECTO);
  const [cargando, setCargando] = useState(true);
  const [errorCurso, setErrorCurso] = useState<string | null>(null);
  const [tamanoLetra, setTamanoLetra] = useState<TamanoLetra>(() => {
    if (typeof window === "undefined") return "normal";
    try {
      const guardado = window.localStorage.getItem(CLAVE_TAMANO_LETRA);
      return esTamanoLetraValido(guardado) ? guardado : "normal";
    } catch {
      return "normal";
    }
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.tamanoLetra = tamanoLetra;
    }
  }, [tamanoLetra]);

  const cambiarTamanoLetra = useCallback((nuevo: TamanoLetra) => {
    setTamanoLetra(nuevo);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.tamanoLetra = nuevo;
    }
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(CLAVE_TAMANO_LETRA, nuevo);
      } catch {
        // Ignorar si el almacenamiento local está restringido
      }
    }
  }, []);

  const cargarDatosAutenticados = useCallback(async (u: Usuario | null) => {
    if (!u) {
      setUsuario(null);
      setModulos([]);
      setProgreso(PROGRESO_DEFECTO);
      setErrorCurso(null);
      return;
    }

    // Guardar identidad autenticada primero para no expulsar al usuario si el catálogo aún está vacío
    setUsuario(u);
    setErrorCurso(null);

    try {
      const [m, p] = await Promise.all([
        modulosService.obtenerTodos(),
        progresoService.obtenerProgresoGlobal(u.id)
      ]);

      setUsuario({
        ...u,
        rachaDias: p.rachaDias,
        mejorRacha: p.mejorRacha
      });
      setModulos(m);
      setProgreso(p);
    } catch (err: unknown) {
      setModulos([]);
      setProgreso(PROGRESO_DEFECTO);
      setErrorCurso(
        err instanceof Error
          ? err.message
          : "No fue posible cargar el contenido del curso en este momento."
      );
    }
  }, []);

  const recargarProgreso = useCallback(async () => {
    try {
      const u = await authService.obtenerUsuarioActual();
      await cargarDatosAutenticados(u);
    } catch {
      // Manejo silencioso si la sesión aún no está activa
    } finally {
      setCargando(false);
    }
  }, [cargarDatosAutenticados]);

  useEffect(() => {
    let activo = true;
    async function inicializar() {
      try {
        const u = await authService.obtenerUsuarioActual();
        if (!activo) return;
        if (!u) {
          setUsuario(null);
          setModulos([]);
          setProgreso(PROGRESO_DEFECTO);
          setErrorCurso(null);
          return;
        }

        setUsuario(u);
        setErrorCurso(null);

        try {
          const [m, p] = await Promise.all([
            modulosService.obtenerTodos(),
            progresoService.obtenerProgresoGlobal(u.id)
          ]);
          if (!activo) return;

          setUsuario({
            ...u,
            rachaDias: p.rachaDias,
            mejorRacha: p.mejorRacha
          });
          setModulos(m);
          setProgreso(p);
        } catch (err: unknown) {
          if (!activo) return;
          setModulos([]);
          setProgreso(PROGRESO_DEFECTO);
          setErrorCurso(
            err instanceof Error
              ? err.message
              : "No fue posible cargar el contenido del curso en este momento."
          );
        }
      } catch {
        if (activo) {
          setUsuario(null);
          setModulos([]);
          setProgreso(PROGRESO_DEFECTO);
          setErrorCurso(null);
        }
      } finally {
        if (activo) setCargando(false);
      }
    }
    inicializar();
    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesionUsuario = async (correo: string, contrasena: string) => {
    const u = await authService.iniciarSesion(correo, contrasena);
    await cargarDatosAutenticados(u);
    return u;
  };

  const cerrarSesionUsuario = async () => {
    await authService.cerrarSesion();
    setUsuario(null);
    setModulos([]);
    setProgreso(PROGRESO_DEFECTO);
    setErrorCurso(null);
  };

  const incrementarRacha = async () => {
    if (!usuario) return;
    const nuevaRacha = await progresoService.actualizarRacha(usuario.id);
    setUsuario((prev) => (prev ? { ...prev, rachaDias: nuevaRacha } : null));
    setProgreso((prev) => ({ ...prev, rachaDias: nuevaRacha }));
  };

  return (
    <AppContext.Provider
      value={{
        usuario,
        modulos,
        progreso,
        cargando,
        errorCurso,
        tamanoLetra,
        cambiarTamanoLetra,
        recargarProgreso,
        iniciarSesionUsuario,
        cerrarSesionUsuario,
        incrementarRacha
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp debe utilizarse dentro de un AppProvider");
  }
  return context;
}
