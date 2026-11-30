export type BloqueLegal =
  | { tipo: "titulo"; texto: string }
  | { tipo: "seccion"; texto: string }
  | { tipo: "subseccion"; texto: string }
  | { tipo: "parrafo"; texto: string }
  | { tipo: "lista"; items: string[] };

export interface DocumentoLegalParseado {
  titulo: string;
  version: string | null;
  bloques: BloqueLegal[];
}

/** Quita escapes de markdown (1\. -> 1.) y el negrita de los encabezados. */
function limpiarEncabezado(linea: string): string {
  return linea
    .replace(/^#+\s*/, "")
    .replace(/\*\*/g, "")
    .replace(/\\(.)/g, "$1")
    .trim();
}

function limpiarEscapes(texto: string): string {
  return texto.replace(/\\(.)/g, "$1").trim();
}

/**
 * Convierte el markdown de los documentos legales (encabezados, párrafos y
 * listas con viñetas) en bloques simples para renderizar sin dependencias.
 * Los `**negritas**` se dejan en el texto y se resuelven al pintar.
 */
export function parsearDocumentoLegal(markdown: string): DocumentoLegalParseado {
  const lineas = markdown.replace(/\r/g, "").split("\n");
  const bloques: BloqueLegal[] = [];
  let titulo = "";
  let version: string | null = null;
  let parrafo: string[] = [];
  let lista: string[] | null = null;

  const cerrarParrafo = () => {
    if (parrafo.length > 0) {
      bloques.push({ tipo: "parrafo", texto: limpiarEscapes(parrafo.join(" ")) });
      parrafo = [];
    }
  };
  const cerrarLista = () => {
    if (lista && lista.length > 0) bloques.push({ tipo: "lista", items: lista });
    lista = null;
  };

  for (const cruda of lineas) {
    const linea = cruda.trim();

    if (linea === "") {
      cerrarParrafo();
      cerrarLista();
      continue;
    }

    if (linea.startsWith("### ")) {
      cerrarParrafo();
      cerrarLista();
      bloques.push({ tipo: "subseccion", texto: limpiarEncabezado(linea) });
    } else if (linea.startsWith("## ")) {
      cerrarParrafo();
      cerrarLista();
      bloques.push({ tipo: "seccion", texto: limpiarEncabezado(linea) });
    } else if (linea.startsWith("# ")) {
      titulo = limpiarEncabezado(linea);
    } else if (/^[*-]\s+/.test(linea)) {
      cerrarParrafo();
      lista = lista ?? [];
      lista.push(limpiarEscapes(linea.replace(/^[*-]\s+/, "")));
    } else if (/^Versi[oó]n\s/i.test(linea) && titulo && bloques.length === 0) {
      version = limpiarEscapes(linea);
    } else {
      cerrarLista();
      parrafo.push(linea);
    }
  }

  cerrarParrafo();
  cerrarLista();

  return { titulo, version, bloques };
}

/** Convierte un texto en un id válido para anclas (sin acentos ni símbolos). */
export function crearIdAncla(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
