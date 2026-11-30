import React from "react";
import { TarjetaIntegrante } from "./TarjetaIntegrante";

/**
 * Plantilla del equipo: reemplaza `nombre` y `rol` de cada integrante.
 * Para agregar o quitar personas basta con editar este arreglo.
 */
const INTEGRANTES = [
  { nombre: "Nombre del integrante", rol: "Rol que tomó en el proyecto" },
  { nombre: "Nombre del integrante", rol: "Rol que tomó en el proyecto" },
  { nombre: "Nombre del integrante", rol: "Rol que tomó en el proyecto" },
  { nombre: "Nombre del integrante", rol: "Rol que tomó en el proyecto" }
];

export function SeccionNosotros() {
  return (
    <section
      id="nosotros"
      aria-labelledby="titulo-nosotros"
      className="mx-auto max-w-[1554px] scroll-mt-6 px-4 py-14 md:px-10 md:py-24"
    >
      <h2
        id="titulo-nosotros"
        className="font-display max-w-4xl text-left text-[1.75rem] font-semibold leading-[1.25] text-[#1E1E1E] sm:text-[2.25rem] md:text-[2.75rem]"
      >
        <span className="text-[#3E4B8F]">Lethics</span> nació como un curso para ayudar a los nuevos
        ingenieros de software y a las personas interesadas en la ética dentro de esta área.
      </h2>

      <h3 className="type-h3 mt-14 text-[#8A5300]">Nuestro equipo</h3>

      <ul className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {INTEGRANTES.map((integrante, i) => (
          <TarjetaIntegrante key={i} nombre={integrante.nombre} rol={integrante.rol} />
        ))}
      </ul>
    </section>
  );
}
