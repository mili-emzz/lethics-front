import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { crearIdAncla, type DocumentoLegalParseado } from "@/lib/utils/documentoLegal";

interface DocumentoLegalProps {
  documento: DocumentoLegalParseado;
  /** Documento hermano al que se enlaza al final (aviso <-> términos). */
  relacionado: { href: string; label: string };
}

/** Convierte `**negrita**` en <strong> sin usar HTML crudo. */
function TextoEnriquecido({ texto }: { texto: string }) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {partes.map((parte, i) =>
        parte.startsWith("**") && parte.endsWith("**") ? (
          <strong key={i} className="font-bold text-[#1E1E1E]">
            {parte.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={i}>{parte}</React.Fragment>
        )
      )}
    </>
  );
}

export function DocumentoLegal({ documento, relacionado }: DocumentoLegalProps) {
  const secciones = documento.bloques.filter((b) => b.tipo === "seccion");

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:px-10 md:py-16">
      <Link
        href="/"
        className="type-btn inline-flex min-h-[44px] items-center gap-2 text-[#3E4B8F] hover:underline underline-offset-4"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        Volver al inicio
      </Link>

      <header className="mt-6 space-y-3">
        <h1 className="type-h1 text-[#3E4B8F]">{documento.titulo}</h1>
        {documento.version && <p className="type-small text-[#595959]">{documento.version}</p>}
      </header>

      {secciones.length > 2 && (
        <nav
          aria-label="Contenido del documento"
          className="mt-8 rounded-[24px] border border-[#D8D8D8] bg-white p-6 shadow-[4px_4px_2px_#FFEBC2]"
        >
          <h2 className="type-h3 text-[#3E4B8F]">Contenido</h2>
          <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
            {secciones.map((s) => (
              <li key={s.texto}>
                <a
                  href={`#${crearIdAncla(s.texto)}`}
                  className="type-body inline-flex min-h-[44px] items-center text-[#3D3D3D] hover:text-[#3E4B8F] hover:underline underline-offset-4"
                >
                  {s.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="mt-10 space-y-5">
        {documento.bloques.map((bloque, i) => {
          switch (bloque.tipo) {
            case "seccion":
              return (
                <h2
                  key={i}
                  id={crearIdAncla(bloque.texto)}
                  className="type-h2 scroll-mt-8 pt-6 text-[#3E4B8F]"
                >
                  {bloque.texto}
                </h2>
              );
            case "subseccion":
              return (
                <h3 key={i} className="type-h3 pt-2 text-[#1E1E1E]">
                  {bloque.texto}
                </h3>
              );
            case "lista":
              return (
                <ul key={i} className="type-body-lectura list-disc space-y-2 pl-6 text-left text-[#3D3D3D] marker:text-[#8A5300]">
                  {bloque.items.map((item, j) => (
                    <li key={j}>
                      <TextoEnriquecido texto={item} />
                    </li>
                  ))}
                </ul>
              );
            case "parrafo":
              return (
                <p key={i} className="type-body-lectura text-left text-[#3D3D3D]">
                  <TextoEnriquecido texto={bloque.texto} />
                </p>
              );
            default:
              return null;
          }
        })}
      </div>

      <div className="mt-12 flex flex-col gap-3 sm:flex-row">
        <Link
          href={relacionado.href}
          className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[#3E4B8F] bg-white px-8 text-[#3E4B8F] transition-colors hover:bg-[#EAEAF1]"
        >
          {relacionado.label}
        </Link>
        <Link
          href="/registro"
          className="type-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3E4B8F] px-8 text-white transition-colors hover:bg-[#323D75]"
        >
          Crear cuenta
        </Link>
      </div>
    </article>
  );
}
