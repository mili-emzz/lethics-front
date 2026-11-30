import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Layers, Brain, ClipboardCheck, Folder } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FFF5EC] text-[#1E1E1E] overflow-x-hidden">
      <Navbar variant="publica" />

      <main id="contenido-principal">
        {/* HERO (Figma 70:608) */}
        <section
          id="inicio"
          className="mx-auto max-w-[1601px] px-4 pt-12 pb-16 md:px-10 md:pt-18 md:pb-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <h1 className="type-hero">
                <span className="block text-[#8A5300]">ILUMINA TU CÓDIGO</span>
                <span className="block text-[#3E4B8F]">CON ÉTICA</span>
              </h1>

              <p className="type-body-lectura max-w-2xl mx-auto lg:mx-0 text-[#595959]">
                Descubre los principios que guían el desarrollo de software responsable.
              </p>

              <div className="pt-2">
                <Link
                  href="/registro"
                  className="type-btn inline-flex min-h-[52px] w-full sm:w-[260px] items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white shadow-[0_4px_2px_rgba(0,0,0,0.2)] hover:bg-[#323D75] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 motion-reduce:hover:translate-y-0"
                >
                  Comenzar
                </Link>
              </div>
            </div>

            {/* Ilustración principal de Lumi */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <Image
                src="/lumi-hero.png"
                alt="Lumi, la mascota de Lethics, dando la bienvenida al curso"
                width={904}
                height={650}
                priority
                className="w-full max-w-[540px] h-auto object-contain"
              />
            </div>
          </div>
        </section>

        {/* SECCIÓN 2: DESARROLLA CON CONSCIENCIA (Figma 70:641) */}
        <section
          id="nosotros"
          className="mx-auto max-w-[1554px] px-4 py-12 md:px-10 md:py-20 space-y-12"
        >
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <h2 className="type-h1 text-[#3E4B8F]">Desarrolla con consciencia</h2>
            <p className="type-body-lectura text-[#3D3D3D]">
              Explora la ética, las leyes y las responsabilidades detrás de la tecnología que creamos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {/* Card 1: Aprende */}
            <article className="group flex flex-col justify-between rounded-[36px] border border-[#D8D8D8] bg-white p-6 md:p-8 shadow-[4px_4px_2px_#FFEBC2] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#3E4B8F]/35 hover:shadow-[6px_8px_14px_#FFEBC2] motion-reduce:hover:translate-y-0">
              <div className="space-y-4">
                <div
                  aria-hidden="true"
                  className="h-52 md:h-60 w-full rounded-[21px] border border-[#D8D8D8] bg-white transition-colors duration-200 group-hover:border-[#3E4B8F]/25 group-hover:bg-[#FFFDF9]"
                />
                <div className="flex justify-end">
                  <span className="type-small inline-flex min-w-[120px] items-center justify-center rounded-full bg-[#FFECC2] px-5 py-1.5 font-bold text-[#8A5300] transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100">
                    Aprende
                  </span>
                </div>
              </div>
              <div className="mt-6 space-y-2.5">
                <h3 className="type-h3 text-[#3E4B8F] transition-colors duration-200 group-hover:text-[#323D75]">
                  Ética digital
                </h3>
                <p className="type-body text-[#595959]">
                  Comprende los principios y responsabilidades que orientan la creación de tecnología.
                </p>
              </div>
            </article>

            {/* Card 2: Descubre */}
            <article className="group flex flex-col justify-between rounded-[36px] border border-[#D8D8D8] bg-white p-6 md:p-8 shadow-[4px_4px_2px_#AED5F6] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#3E4B8F]/35 hover:shadow-[6px_8px_14px_#AED5F6] motion-reduce:hover:translate-y-0">
              <div className="space-y-4">
                <div
                  aria-hidden="true"
                  className="h-52 md:h-60 w-full rounded-[21px] border border-[#D8D8D8] bg-white transition-colors duration-200 group-hover:border-[#3E4B8F]/25 group-hover:bg-[#F4F8FD]/60"
                />
                <div className="flex justify-end">
                  <span className="type-small inline-flex min-w-[120px] items-center justify-center rounded-full bg-[#FFECC2] px-5 py-1.5 font-bold text-[#8A5300] transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100">
                    Descubre
                  </span>
                </div>
              </div>
              <div className="mt-6 space-y-2.5">
                <h3 className="type-h3 text-[#3E4B8F] transition-colors duration-200 group-hover:text-[#323D75]">
                  Leyes y normativas
                </h3>
                <p className="type-body text-[#595959]">
                  Descubre las reglas que regulan el desarrollo de software y el uso responsable de la tecnología.
                </p>
              </div>
            </article>

            {/* Card 3: Aplica */}
            <article className="group flex flex-col justify-between rounded-[36px] border border-[#D8D8D8] bg-white p-6 md:p-8 shadow-[4px_4px_2px_#FFEBC2] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#3E4B8F]/35 hover:shadow-[6px_8px_14px_#FFEBC2] motion-reduce:hover:translate-y-0">
              <div className="space-y-4">
                <div
                  aria-hidden="true"
                  className="h-52 md:h-60 w-full rounded-[21px] border border-[#D8D8D8] bg-white transition-colors duration-200 group-hover:border-[#3E4B8F]/25 group-hover:bg-[#FFFDF9]"
                />
                <div className="flex justify-end">
                  <span className="type-small inline-flex min-w-[120px] items-center justify-center rounded-full bg-[#FFECC2] px-5 py-1.5 font-bold text-[#8A5300] transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100">
                    Aplica
                  </span>
                </div>
              </div>
              <div className="mt-6 space-y-2.5">
                <h3 className="type-h3 text-[#3E4B8F] transition-colors duration-200 group-hover:text-[#323D75]">
                  Desarrollo responsable
                </h3>
                <p className="type-body text-[#595959]">
                  Aprende a reconocer los dilemas y las consecuencias de las decisiones tecnológicas.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* SECCIÓN 3: CUADRÍCULA 2x2 AZUL/CREMA + ILUSTRACIÓN (Figma 70:319) */}
        <section className="mx-auto max-w-[1554px] px-4 py-14 md:px-10 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
              {/* Flashcards (#3A4A88) */}
              <div className="group flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-[29px] border border-[#D8D8D8] bg-[#3A4A88] p-7 text-center text-white shadow-[3px_3px_2px_#838FCC] transition-all duration-200 ease-out hover:-translate-y-1 hover:bg-[#323D75] hover:border-[#838FCC] hover:shadow-[5px_8px_14px_rgba(58,74,136,0.35)] motion-reduce:hover:translate-y-0">
                <Layers className="h-12 w-12 text-white stroke-[1.75] transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" aria-hidden="true" />
                <h3 className="type-h2 text-white">Flashcards</h3>
                <p className="type-body text-white/95">
                  Repasa conceptos clave con tarjetas interactivas.
                </p>
              </div>

              {/* Simuladores (#FFDE97 con contraste WCAG AA: #3E4B8F y #1E1E1E) */}
              <div className="group flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-[29px] border border-[#D8D8D8] bg-[#FFDE97] p-7 text-center shadow-[3px_3px_2px_#FFEBBF] transition-all duration-200 ease-out hover:-translate-y-1 hover:bg-[#FFD475] hover:border-[#8A5300]/30 hover:shadow-[5px_8px_14px_#FFE3A3] motion-reduce:hover:translate-y-0">
                <Brain className="h-12 w-12 text-[#3E4B8F] stroke-[1.75] transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" aria-hidden="true" />
                <h3 className="type-h2 text-[#3E4B8F]">Simuladores</h3>
                <p className="type-body text-[#1E1E1E]">
                  Analiza tus decisiones con ayuda de la IA.
                </p>
              </div>

              {/* Cuestionarios (#FFDE97 con contraste WCAG AA: #3E4B8F y #1E1E1E) */}
              <div className="group flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-[29px] border border-[#D8D8D8] bg-[#FFDE97] p-7 text-center shadow-[3px_3px_2px_#FFEBBF] transition-all duration-200 ease-out hover:-translate-y-1 hover:bg-[#FFD475] hover:border-[#8A5300]/30 hover:shadow-[5px_8px_14px_#FFE3A3] motion-reduce:hover:translate-y-0">
                <ClipboardCheck className="h-12 w-12 text-[#3E4B8F] stroke-[1.75] transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" aria-hidden="true" />
                <h3 className="type-h2 text-[#3E4B8F]">Cuestionarios</h3>
                <p className="type-body text-[#1E1E1E]">
                  Pon a prueba tus conocimientos con preguntas clave.
                </p>
              </div>

              {/* Proyecto final (#3A4A88) */}
              <div className="group flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-[29px] border border-[#D8D8D8] bg-[#3A4A88] p-7 text-center text-white shadow-[3px_3px_2px_#838FCC] transition-all duration-200 ease-out hover:-translate-y-1 hover:bg-[#323D75] hover:border-[#838FCC] hover:shadow-[5px_8px_14px_rgba(58,74,136,0.35)] motion-reduce:hover:translate-y-0">
                <Folder className="h-12 w-12 text-white stroke-[1.75] transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" aria-hidden="true" />
                <h3 className="type-h2 text-white">Proyecto final</h3>
                <p className="type-body text-white/95">
                  Aplica lo aprendido para resolver una problemática.
                </p>
              </div>
            </div>

            {/* Ilustración secundaria de Lumi */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <Image
                src="/lumi-hero-secundaria.png"
                alt="Lumi acompañando el recorrido de aprendizaje"
                width={705}
                height={507}
                className="w-full max-w-[500px] h-auto object-contain"
              />
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER (Figma 70:727) */}
      <footer id="contacto" className="mx-auto max-w-[1421px] px-4 pt-12 pb-12 md:px-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10 border-l-2 border-[#D8D8D8] pl-6 md:pl-8 py-4">
          <div className="max-w-lg space-y-3">
            <span className="type-logo block text-lethics-brand">Lethics</span>
            <p className="type-body text-[#595959]">
              Plataforma educativa para el aprendizaje de ética en el desarrollo de software.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-8 md:gap-16 type-body text-[#1E1E1E]">
            <ul className="space-y-2">
              <li>
                <Link
                  href="/manual"
                  className="inline-flex min-h-[44px] items-center hover:text-[#3E4B8F] hover:underline underline-offset-4 transition-colors"
                >
                  Aviso de privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/manual"
                  className="inline-flex min-h-[44px] items-center hover:text-[#3E4B8F] hover:underline underline-offset-4 transition-colors"
                >
                  Términos y condiciones de Uso
                </Link>
              </li>
              <li>
                <Link
                  href="/manual"
                  className="inline-flex min-h-[44px] items-center hover:text-[#3E4B8F] hover:underline underline-offset-4 transition-colors"
                >
                  Manual de Usuario
                </Link>
              </li>
            </ul>

            <ul className="space-y-2">
              <li>
                <a
                  href="#inicio"
                  className="inline-flex min-h-[44px] items-center hover:text-[#3E4B8F] hover:underline underline-offset-4 transition-colors"
                >
                  Inicio
                </a>
              </li>
              <li>
                <a
                  href="#nosotros"
                  className="inline-flex min-h-[44px] items-center hover:text-[#3E4B8F] hover:underline underline-offset-4 transition-colors"
                >
                  Nosotros
                </a>
              </li>
              <li>
                <a
                  href="#contacto"
                  className="inline-flex min-h-[44px] items-center hover:text-[#3E4B8F] hover:underline underline-offset-4 transition-colors"
                >
                  Contacto
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="type-small mt-10 text-center text-[#595959]">
          © 2026 Lethics. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}
