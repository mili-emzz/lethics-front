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
    contrasena: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(1024, "La contraseña excede la longitud permitida.")
      .regex(/[A-Z]/, "Debe contener al menos una mayúscula.")
      .regex(/[0-9]/, "Debe contener al menos un número."),
    confirmarContrasena: z.string().min(1, "Confirma tu contraseña."),
    rol: z.enum(["estudiante", "profesionista", "casual"]).optional()
  })
  .refine((data) => data.contrasena === data.confirmarContrasena, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmarContrasena"]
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
    .length(6, "El código de verificación consta de exactamente 6 dígitos.")
    .regex(/^[0-9]{6}$/, "El código solo debe contener números.")
});

export type VerificarCorreoFormData = z.infer<typeof VerificarCorreoSchema>;

export const SimuladorRespuestaSchema = z.object({
  textoRespuesta: z
    .string()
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
