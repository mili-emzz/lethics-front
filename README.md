# Lethics 1.0

Lethics es una plataforma educativa web pensada para el aprendizaje autodidacta sobre ética, principios, leyes y normas que rigen el desarrollo de software. Está diseñada para estudiantes y profesionales mayores de 17 años que quieren entender el impacto real de la tecnología que construyen, sin lecturas pesadas ni formatos aburridos.

El curso está organizado en 5 módulos secuenciales. En cada módulo recorres lecciones con autoguardado de progreso, repasas conceptos clave con flashcards interactivas, practicas con un simulador de casos reales que te da retroalimentación cualitativa con IA, y validas lo aprendido en un cuestionario (con calificación mínima aprobatoria del 70%). Al completar los 5 módulos se habilita la entrega del proyecto final (archivo o enlace a repositorio) y el examen final global. Además, la plataforma incluye un panel de progreso, sistema de racha por días activos, historial de intentos y manual de usuario.

## Despliegue

- **Aplicación en producción:** `[Pendiente: agregar aquí el link del despliegue]`
- **API desplegada (demo):** `https://54-208-149-235.sslip.io/api/v1` (Swagger: `https://54-208-149-235.sslip.io/docs`)
- **Entorno local (desarrollo):** `http://localhost:3001` (con proxy `/api/v1/*` en Next.js hacia `https://54-208-149-235.sslip.io/api/v1/*` mediante `BACKEND_URL`)

## Stack tecnológico

- **Framework y UI:** Next.js 16.4.5 (App Router), React 19.3.0 y TypeScript 5
- **Estilos y animaciones:** Tailwind CSS v4, Framer Motion 14.9.1, Lucide React 1.68.0 y Morphicons 2.0.2
- **Formularios y validación:** React Hook Form 7.91.0, `@hookform/resolvers` 7.0.2 y Zod 4.6.7
- **Gráficas, notificaciones y utilidades:** Recharts 3.10.1, Sonner 2.0.8, `date-fns` 4.4.0, `clsx` y `tailwind-merge`

