import { z } from "zod";

export const LoginSchema = z.object({
  correo: z
    .string()
    .trim()
    .min(1, "El correo electrónico es requerido.")
    .max(254, "El correo no puede exceder 254 caracteres.")
    .email("Ingresa un correo electrónico válido."),
  contrasena: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .max(1024, "La contraseña excede la longitud permitida.")
});

export type LoginFormData = z.infer<typeof LoginSchema>;

export const RegistroPaso1Schema = z.object({
  nombreCompleto: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(200, "El nombre no puede exceder 200 caracteres.")
});

export const RegistroPaso2Schema = z.object({
  correo: z
    .string()
    .min(1, "El correo electrónico es requerido.")
    .max(254, "El correo no puede exceder 254 caracteres.")
    .email("Ingresa un correo institucional o personal válido.")
});

export const RegistroPaso3Schema = z
  .object({
    contrasena: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(1024, "La contraseña excede la longitud permitida.")
      .regex(/[A-Z]/, "Debe contener al menos una letra mayúscula.")
      .regex(/[0-9]/, "Debe contener al menos un número."),
    confirmarContrasena: z.string().min(1, "Confirma tu contraseña."),
    rol: z.enum(["estudiante", "profesionista", "casual"])
  })
  .refine((data) => data.contrasena === data.confirmarContrasena, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmarContrasena"]
  });

export const EDAD_MINIMA_REGISTRO = 17;
export const EDAD_MAXIMA_REGISTRO = 120;
export const ANIO_MINIMO_NACIMIENTO = 1900;

export interface ResultadoValidacionFecha {
  valida: boolean;
  campo?: "diaNacimiento" | "mesNacimiento" | "anioNacimiento";
  motivo?: string;
}

export function formatearFechaNacimientoISO(
  dia: string,
  mes: string,
  anio: string
): string {
  const d = dia.trim().padStart(2, "0");
  const m = mes.trim().padStart(2, "0");
  const a = anio.trim();
  return `${a}-${m}-${d}`;
}

export function validarFechaNacimientoPartes(
  dia: string,
  mes: string,
  anio: string,
  hoy: Date = new Date()
): ResultadoValidacionFecha {
  const diaLimpio = dia.trim();
  const mesLimpio = mes.trim();
  const anioLimpio = anio.trim();

  if (!diaLimpio && !mesLimpio && !anioLimpio) {
    return {
      valida: false,
      campo: "diaNacimiento",
      motivo: "Ingresa tu fecha de nacimiento (día, mes y año)."
    };
  }

  if (!diaLimpio) {
    return { valida: false, campo: "diaNacimiento", motivo: "Ingresa el día de nacimiento." };
  }
  if (!mesLimpio) {
    return { valida: false, campo: "mesNacimiento", motivo: "Selecciona el mes de nacimiento." };
  }
  if (!anioLimpio) {
    return { valida: false, campo: "anioNacimiento", motivo: "Ingresa el año de nacimiento." };
  }

  if (!/^\d{1,2}$/.test(diaLimpio)) {
    return { valida: false, campo: "diaNacimiento", motivo: "El día debe contener solo números." };
  }
  if (!/^\d{1,2}$/.test(mesLimpio)) {
    return { valida: false, campo: "mesNacimiento", motivo: "El mes debe contener solo números." };
  }
  if (!/^\d{4}$/.test(anioLimpio)) {
    return {
      valida: false,
      campo: "anioNacimiento",
      motivo: "El año debe tener exactamente 4 dígitos (ej. 2004)."
    };
  }

  const diaNum = Number(diaLimpio);
  const mesNum = Number(mesLimpio);
  const anioNum = Number(anioLimpio);
  const anioActual = hoy.getFullYear();

  if (mesNum < 1 || mesNum > 12) {
    return { valida: false, campo: "mesNacimiento", motivo: "El mes debe estar entre 01 y 12." };
  }

  if (diaNum < 1 || diaNum > 31) {
    return { valida: false, campo: "diaNacimiento", motivo: "El día debe estar entre 01 y 31." };
  }

  if (anioNum < ANIO_MINIMO_NACIMIENTO || anioNum > anioActual) {
    return {
      valida: false,
      campo: "anioNacimiento",
      motivo: `El año debe estar entre ${ANIO_MINIMO_NACIMIENTO} y ${anioActual}.`
    };
  }

  const fechaCalendario = new Date(Date.UTC(anioNum, mesNum - 1, diaNum));
  const fechaReal =
    fechaCalendario.getUTCFullYear() === anioNum &&
    fechaCalendario.getUTCMonth() === mesNum - 1 &&
    fechaCalendario.getUTCDate() === diaNum;

  if (!fechaReal) {
    return {
      valida: false,
      campo: "diaNacimiento",
      motivo: "La fecha ingresada no existe en el calendario. Verifica el día y el mes."
    };
  }

  const hoySinHora = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()));
  if (fechaCalendario > hoySinHora) {
    return {
      valida: false,
      campo: "anioNacimiento",
      motivo: "La fecha de nacimiento no puede ser futura."
    };
  }

  let edad = hoy.getFullYear() - anioNum;
  const mesActual = hoy.getMonth() + 1;
  const diaActual = hoy.getDate();
  if (mesActual < mesNum || (mesActual === mesNum && diaActual < diaNum)) {
    edad -= 1;
  }

  if (edad < EDAD_MINIMA_REGISTRO) {
    return {
      valida: false,
      campo: "anioNacimiento",
      motivo: `Debes tener al menos ${EDAD_MINIMA_REGISTRO} años para registrarte en Lethics.`
    };
  }

  if (edad > EDAD_MAXIMA_REGISTRO) {
    return {
      valida: false,
      campo: "anioNacimiento",
      motivo: "Ingresa una fecha de nacimiento válida."
    };
  }

  return { valida: true };
}

export const RegistroCompletoSchema = z
  .object({
    nombreCompleto: z
      .string()
      .trim()
      .min(3, "El nombre debe tener al menos 3 caracteres.")
      .max(200, "El nombre no puede exceder 200 caracteres."),
    correo: z
      .string()
      .trim()
      .min(1, "El correo electrónico es requerido.")
      .max(254, "El correo no puede exceder 254 caracteres.")
      .email("Ingresa un correo electrónico válido."),
    diaNacimiento: z.string(),
    mesNacimiento: z.string(),
    anioNacimiento: z.string(),
    contrasena: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(1024, "La contraseña excede la longitud permitida.")
      .regex(/[A-Z]/, "Debe contener al menos una mayúscula.")
      .regex(/[0-9]/, "Debe contener al menos un número."),
    confirmarContrasena: z.string().min(1, "Confirma tu contraseña."),
    rol: z.enum(["estudiante", "profesionista", "casual"]).optional()
  })
  .superRefine((data, ctx) => {
    const resultadoFecha = validarFechaNacimientoPartes(
      data.diaNacimiento,
      data.mesNacimiento,
      data.anioNacimiento
    );
    if (!resultadoFecha.valida) {
      ctx.addIssue({
        code: "custom",
        message: resultadoFecha.motivo || "Ingresa una fecha de nacimiento válida.",
        path: [resultadoFecha.campo || "diaNacimiento"]
      });
    }

    if (data.contrasena !== data.confirmarContrasena) {
      ctx.addIssue({
        code: "custom",
        message: "Las contraseñas no coinciden.",
        path: ["confirmarContrasena"]
      });
    }
  });

export type RegistroCompletoFormData = z.infer<typeof RegistroCompletoSchema>;

export const RecuperarContrasenaSchema = z.object({
  correo: z
    .string()
    .trim()
    .min(1, "El correo electrónico es requerido.")
    .max(254, "El correo no puede exceder 254 caracteres.")
    .email("Ingresa un correo electrónico válido.")
});

export type RecuperarContrasenaFormData = z.infer<typeof RecuperarContrasenaSchema>;

export const RestablecerContrasenaSchema = z
  .object({
    token: z
      .string()
      .trim()
      .length(43, "El token recibido por correo debe tener exactamente 43 caracteres."),
    nuevaContrasena: z
      .string()
      .min(8, "La nueva contraseña debe tener al menos 8 caracteres.")
      .max(1024, "La contraseña excede la longitud permitida.")
      .regex(/[A-Z]/, "Debe contener al menos una mayúscula.")
      .regex(/[0-9]/, "Debe contener al menos un número."),
    confirmarContrasena: z.string().min(1, "Confirma tu nueva contraseña.")
  })
  .refine((data) => data.nuevaContrasena === data.confirmarContrasena, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmarContrasena"]
  });

export type RestablecerContrasenaFormData = z.infer<typeof RestablecerContrasenaSchema>;

export const VerificarCorreoSchema = z.object({
  codigo: z
    .string()
    .trim()
    .length(6, "El código de verificación consta de exactamente 6 dígitos.")
    .regex(/^[0-9]{6}$/, "El código solo debe contener números.")
});

export type VerificarCorreoFormData = z.infer<typeof VerificarCorreoSchema>;

export const SimuladorRespuestaSchema = z.object({
  textoRespuesta: z
    .string()
    .trim()
    .min(40, "Tu análisis reflexivo debe tener al menos 40 caracteres para una evaluación significativa.")
    .max(5000, "Tu respuesta no debe exceder los 5000 caracteres.")
});

export type SimuladorRespuestaFormData = z.infer<typeof SimuladorRespuestaSchema>;

export const MAX_FILE_SIZE = 10_000_000; // 10,000,000 bytes según política aprobada del backend
export const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
] as const;

export const HOSTS_EVIDENCIA_PERMITIDOS = [
  "github.com",
  "drive.google.com",
  "docs.google.com",
  "youtube.com",
  "www.youtube.com",
  "youtu.be"
] as const;

export function validarUrlEvidenciaPermitida(
  valor: string,
  hostsPermitidos: readonly string[] = HOSTS_EVIDENCIA_PERMITIDOS
): { valida: boolean; motivo?: string } {
  const limpio = valor.trim();
  if (!limpio) return { valida: true };

  let url: URL;
  try {
    url = new URL(limpio);
  } catch {
    return { valida: false, motivo: "Ingresa una URL completa válida (ej. https://github.com/usuario/proyecto)." };
  }

  if (url.protocol !== "https:") {
    return { valida: false, motivo: "El enlace debe utilizar obligatoriamente HTTPS." };
  }

  if (url.username || url.password) {
    return { valida: false, motivo: "El enlace no puede incluir credenciales de acceso." };
  }

  if (url.port !== "") {
    return { valida: false, motivo: "El enlace debe usar el puerto estándar de HTTPS." };
  }

  if (url.hash !== "") {
    return { valida: false, motivo: "El enlace no debe contener fragmentos (#)." };
  }

  const host = url.hostname.toLowerCase();
  if (!hostsPermitidos.includes(host)) {
    return {
      valida: false,
      motivo: `Solo se aceptan enlaces de: ${hostsPermitidos.join(", ")}.`
    };
  }

  return { valida: true };
}

export function validarArchivoProyecto(
  archivo: File | null | undefined,
  maxBytes: number = MAX_FILE_SIZE
): { valido: boolean; motivo?: string } {
  if (!archivo) {
    return {
      valido: false,
      motivo: "Debes adjuntar obligatoriamente tu documento en formato PDF o DOCX."
    };
  }

  const nombreLower = archivo.name.toLowerCase();
  const extensionValida = nombreLower.endsWith(".pdf") || nombreLower.endsWith(".docx");
  const mimeValido =
    archivo.type === "" ||
    (ACCEPTED_FILE_TYPES as readonly string[]).includes(archivo.type);

  if (!extensionValida || !mimeValido) {
    return {
      valido: false,
      motivo: "Formato no permitido. Sube únicamente un archivo PDF (.pdf) o Word (.docx)."
    };
  }

  if (archivo.size <= 0) {
    return { valido: false, motivo: "El archivo seleccionado está vacío." };
  }

  if (archivo.size > maxBytes) {
    const mb = (maxBytes / 1_000_000).toFixed(0);
    return {
      valido: false,
      motivo: `El documento supera el límite máximo permitido (${mb} MB / ${maxBytes.toLocaleString("es-MX")} bytes).`
    };
  }

  return { valido: true };
}

const EnlaceOpcionalSchema = z
  .string()
  .trim()
  .refine((val) => validarUrlEvidenciaPermitida(val).valida, {
    message:
      "Ingresa una URL HTTPS válida sin fragmentos (#) de GitHub, Google Drive, Google Docs o YouTube."
  });

export const ProyectoEntregaSchema = z.object({
  enlace1: EnlaceOpcionalSchema.optional().or(z.literal("")),
  enlace2: EnlaceOpcionalSchema.optional().or(z.literal("")),
  enlace3: EnlaceOpcionalSchema.optional().or(z.literal(""))
});

export type ProyectoEntregaFormData = z.infer<typeof ProyectoEntregaSchema>;
