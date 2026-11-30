import React from "react";
import Link from "next/link";

const CLASE_ENLACE =
  "inline-flex min-h-[44px] items-center hover:text-[#3E4B8F] hover:underline underline-offset-4 transition-colors";

export function FooterPublico() {
  return (
    <footer id="contacto" className="mx-auto max-w-[1421px] px-4 pt-12 pb-12 md:px-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10 border-l-2 border-[#D8D8D8] pl-6 md:pl-8 py-4">
        <div className="max-w-lg space-y-3">
          <span className="type-logo block text-lethics-brand">Lethics</span>
          <p className="type-body text-[#595959]">
            Plataforma educativa para el aprendizaje de ética en el desarrollo de software.
          </p>
        </div>

        <nav aria-label="Pie de página" className="flex flex-col sm:flex-row gap-8 md:gap-16 type-body text-[#1E1E1E]">
          <ul className="space-y-2">
            <li>
              <Link href="/aviso-de-privacidad" className={CLASE_ENLACE}>
                Aviso de privacidad
              </Link>
            </li>
            <li>
              <Link href="/terminos-y-condiciones" className={CLASE_ENLACE}>
                Términos y condiciones de Uso
              </Link>
            </li>
            <li>
              <Link href="/manual" className={CLASE_ENLACE}>
                Manual de Usuario
              </Link>
            </li>
          </ul>

          <ul className="space-y-2">
            <li>
              <Link href="/#inicio" className={CLASE_ENLACE}>
                Inicio
              </Link>
            </li>
            <li>
              <Link href="/#nosotros" className={CLASE_ENLACE}>
                Nosotros
              </Link>
            </li>
            <li>
              <Link href="/#contacto" className={CLASE_ENLACE}>
                Contacto
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <p className="type-small mt-10 text-center text-[#595959]">
        © 2026 Lethics. Todos los derechos reservados.
      </p>
    </footer>
  );
}
