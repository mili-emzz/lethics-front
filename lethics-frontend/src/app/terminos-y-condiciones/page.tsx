import React from "react";
import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Navbar } from "@/components/layout/Navbar";
import { FooterPublico } from "@/components/layout/FooterPublico";
import { DocumentoLegal } from "@/components/layout/DocumentoLegal";
import { parsearDocumentoLegal } from "@/lib/utils/documentoLegal";

export const metadata: Metadata = {
  title: "Términos y condiciones | Lethics",
  description: "Condiciones de uso de la plataforma educativa Lethics."
};

export default function TerminosCondicionesPage() {
  const markdown = readFileSync(join(process.cwd(), "src/content/legal/terminos-condiciones.md"), "utf-8");
  const documento = parsearDocumentoLegal(markdown);

  return (
    <div className="min-h-screen bg-[#FFF5EC] text-[#1E1E1E] overflow-x-hidden">
      <Navbar variant="publica" />
      <main id="contenido-principal">
        <DocumentoLegal
          documento={documento}
          relacionado={{ href: "/aviso-de-privacidad", label: "Ver aviso de privacidad" }}
        />
      </main>
      <FooterPublico />
    </div>
  );
}
