import React from "react";
import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Navbar } from "@/components/layout/Navbar";
import { FooterPublico } from "@/components/layout/FooterPublico";
import { DocumentoLegal } from "@/components/layout/DocumentoLegal";
import { parsearDocumentoLegal } from "@/lib/utils/documentoLegal";

export const metadata: Metadata = {
  title: "Aviso de privacidad | Lethics",
  description: "Cómo recopilamos, usamos y protegemos tus datos personales en Lethics."
};

export default function AvisoPrivacidadPage() {
  const markdown = readFileSync(join(process.cwd(), "src/content/legal/aviso-privacidad.md"), "utf-8");
  const documento = parsearDocumentoLegal(markdown);

  return (
    <div className="min-h-screen bg-[#FFF5EC] text-[#1E1E1E] overflow-x-hidden">
      <Navbar variant="publica" />
      <main id="contenido-principal">
        <DocumentoLegal
          documento={documento}
          relacionado={{ href: "/terminos-y-condiciones", label: "Ver términos y condiciones" }}
        />
      </main>
      <FooterPublico />
    </div>
  );
}
