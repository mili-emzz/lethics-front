# Guía de Diseño y Experiencia de Usuario (DESIGN.md)

Documento maestro de diseño para **Lethics 1.0**, construido a partir del archivo oficial en Figma (`fileKey: bu0YqNIbyAIZb3OY7jbAYY`), los requerimientos de interfaz y los criterios de accesibilidad **WCAG 2.1 nivel AA**.

## 1. Principios de Diseño
Lethics combina un tono cercano, educativo y amigable con una jerarquía visual clara que guía al estudiante paso a paso sin abrumarlo.
- **Enfoque Mobile-First:** Toda vista debe operar de forma cómoda desde `320px` (teléfonos pequeños), pasando por el punto base móvil de Figma (`440px`), hasta pantallas de escritorio (`1280px` a `1728px`).
- **Calidez y Legibilidad:** Uso constante del fondo crema cálido para reducir la fatiga visual en sesiones de lectura y estudio, contrastado con tarjetas blancas limpias y acentos en azul índigo.
- **Uniformidad Total:** Todas las vistas comparten la misma plantilla de navegación (`Navbar`) y la misma escala tipográfica oficial.

## 2. Paleta de Colores Oficial (Tokens WCAG 2.1 AA)

### Fondos y Superficies
- **Fondo Principal (Canvas):** `#FFF5EC` (Crema cálido base en todas las pantallas).
- **Superficie de Tarjetas y Contenedores:** `#FFFFFF` (Blanco puro).
- **Superficies Suaves de Apoyo (Cards / Estados):** `#F4F8FD` (Azul muy claro), `#E2F1F1` (Menta suave), `#FEF5F8` (Rosa tenue), `#EAEAF1` (Gris azulado claro para fondos secundarios).

### Colores de Marca y Acento
- **Primario Índigo:** `#3E4B8F` (Color principal de marca, encabezados destacados, enlaces y botones primarios; contraste `8.1:1` sobre `#FFFFFF` y `7.4:1` sobre `#FFF5EC`).
- **Primario Profundo (Evaluaciones):** `#3B3485` (Variante para acciones críticas de envío y bordes de botones secundarios en cuestionarios; contraste `10.2:1` sobre `#FFFFFF`).
- **Acento Dorado / Racha (Decorativo e Íconos):** `#FFB006` (Ícono de fuego de la racha diaria, trazos de progreso y elementos decorativos; **no usar para texto sobre blanco o crema**).
- **Texto Dorado Accesible (WCAG AA):** `#8A5300` (Ámbar oscuro obligatorio para texto e indicadores numéricos dorados sobre `#FFFFFF` [`6.8:1`] y sobre `#FFEBC2`/`#FFECC2` [`6.1:1`]).
- **Acento Crema Pastel:** `#FFDE97`, `#FFECC2` y `#FFEBC2` (Fondos de etiquetas, badges de módulos/lecciones y tarjetas destacadas; siempre acompañados de texto `#1E1E1E`, `#3E4B8F` o `#8A5300`).
- **Acento Alerta / Error Accesible:** `#C83E00` para texto de error sobre blanco/crema (`5.3:1`) y `#FF5E19` solo para bordes o íconos decorativos.

### Textos y Neutros
- **Texto Principal / Títulos:** `#1E1E1E` (`16.7:1` sobre `#FFFFFF`, `15.4:1` sobre `#FFF5EC`).
- **Texto de Lectura / Cuerpo:** `#3D3D3D` y `#474747` (`9.3:1` sobre `#FFFFFF`).
- **Texto Secundario / Metadatos / Placeholders:** `#595959` (`7.0:1` sobre `#FFFFFF`, `6.4:1` sobre `#FFF5EC`) y `#5C5C54` (`6.2:1`). Evitar `#959595` en texto legible.
- **Bordes y Divisores:** `#D8D8D8` (Bordes neutros de tarjetas/tabs), `#767676` (Bordes de inputs para cumplir `3:1` WCAG 1.4.11) y `#80849D` (Bordes apagados en tono índigo).

## 3. Escala Tipográfica Oficial (Tamaños Predeterminados)

Familias oficiales:
- **Títulos y Display (`.font-display`):** `Plus Jakarta Sans` (pesos `600`, `700`, `800`) como equivalente web limpio para encabezados de pantalla, títulos de módulos y portadas.
- **Cuerpo de Interfaz y Lectura (`.font-body`):** `Inter` (pesos `400`, `500`, `600`, `700`), con respaldo `Arial, Helvetica, sans-serif` para máxima legibilidad en lecciones largas.

Todas las vistas deben usar exactamente los siguientes tamaños predeterminados (implementados como clases utilitarias en `src/app/globals.css`):

| Rol Tipográfico | Clase CSS | Móvil (`< 768px`) | Escritorio (`>= 768px`) | Peso | Interlineado | Uso Principal |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / Hero** | `.type-hero` | `36px` (`2.25rem`) | `56px` (`3.5rem`) | `800` | `1.08` | Portada principal de Landing (`h1`) |
| **Título de Página (`h1`)** | `.type-h1` | `28px` (`1.75rem`) | `36px` (`2.25rem`) | `800` | `1.2` | Título único de cada vista (`Dashboard`, `Perfil`, `Lección`, `Historial`, `Auth`, etc.) |
| **Subtítulo / Sección (`h2`)** | `.type-h2` | `22px` (`1.375rem`) | `28px` (`1.75rem`) | `700` | `1.25` | Encabezados de sección, títulos de módulos y bloques |
| **Título de Tarjeta (`h3`)** | `.type-h3` | `18px` (`1.125rem`) | `20px` (`1.25rem`) | `700` | `1.3` | Títulos internos de tarjetas, dropdowns y preguntas |
| **Cuerpo de Lectura** | `.type-body-lectura` | `16px` (`1rem`) | `18px` (`1.125rem`) | `400` | `1.65` | Párrafos de lecciones, casos del simulador y enunciados |
| **Cuerpo Estándar** | `.type-body` | `16px` (`1rem`) | `16px` (`1rem`) | `400` | `1.6` | Descripciones generales, listas, instrucciones y tablas |
| **Texto Secundario / Meta** | `.type-small` | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `500` | `1.5` | Fechas, subtítulos auxiliares, ayudas y pie de página |
| **Etiqueta de Formulario** | `.type-label` | `16px` (`1rem`) | `16px` (`1rem`) | `600` | `1.4` | `<label>` de todos los formularios e inputs |
| **Botones y Controles** | `.type-btn` | `16px` (`1rem`) | `16px` (`1rem`) | `700` | `1.25` | Botones primarios, secundarios, pestañas y CTAs |
| **Navbar (Enlaces y CTA)** | `.type-nav` | `16px` (`1rem`) | `16px` (`1rem`) | `700` | `1.25` | **Tamaño único obligatorio** para todos los enlaces, botón *Iniciar sesión* y contador de racha |
| **Logo en Navbar** | `.type-logo` | `24px` (`1.5rem`) | `28px` (`1.75rem`) | `800` | `1.0` | Texto de marca `Lethics` en todas las variantes de la navbar |

Reglas tipográficas obligatorias:
- Nunca usar `text-justify` en párrafos largos; usar siempre alineación izquierda (`text-left`) para evitar espacios irregulares y facilitar la lectura a personas con dislexia (WCAG 1.4.8).
- Mantener una sola etiqueta `<h1>` por vista y respetar la jerarquía secuencial (`h1` -> `h2` -> `h3`) sin saltar niveles.
- Evitar tamaños menores a `14px` (`0.875rem`) para texto informativo; `12px` queda restringido únicamente a badges compactos con alto contraste.

## 4. Sistema de Botones y Controles

### Botón Primario
- **Uso:** Acción principal única por sección (*Iniciar sesión*, *Comenzar*, *Iniciar curso*, *Enviar*, *Analizar respuesta*, *Finalizar*).
- **Estilo:** Relleno sólido `#3E4B8F` (o `#3B3485` en envíos de evaluación), texto `#FFFFFF`, clase `.type-btn` (`16px` bold), altura mínima `48px`, bordes redondeados (`rounded-full`).
- **Estados:**
  - *Hover:* Oscurecimiento (`#323D75`).
  - *Focus-visible:* Anillo visible de `2px` en `#3E4B8F` con `outline-offset: 2px`.
  - *Disabled:* Opacidad reducida (`50%`) y cursor deshabilitado (`RN-02` / formularios incompletos).

### Botón Secundario
- **Uso:** Acciones complementarias o de navegación alternativa (*Revisar respuestas*, *Volver*, pestañas *Descripción* / *Plan de estudios*).
- **Estilo:** Fondo `#FFFFFF`, borde de `2px` en `#3B3485` / `#3E4B8F`, texto `#3E4B8F`, clase `.type-btn`, altura mínima `48px`, bordes `rounded-full`.
- **Estados:** *Hover* con tinte suave `#EAEAF1`.

### Botón Terciario / Pastilla / Ghost
- **Variante Pastilla (Pill Acento):** Fondo `#FFECC2` o `#FFEBC2`, texto `#8A5300` o `#3E4B8F` (contraste AA garantizado), `rounded-full`, usado para indicadores o tags (*5 Módulos*, *50 lecciones*, *Aprende*, *Descubre*, *Aplica*).
- **Variante Ghost / Enlace:** Sin relleno ni borde, texto `#3E4B8F` con subrayado en hover o estado activo, altura mínima táctil `44px`.

## 5. Plantilla Única de Navbar y Elementos Permanentes

1. **Plantilla de Encabezado Fijo (`Navbar.tsx`):**
   - Contenedor pill unificado para toda la aplicación: `max-w-[1601px]`, `rounded-full`, `border border-black/40`, `bg-white`, `shadow-[0_4px_4px_#FFEBC2]`, altura uniforme **`64px` en móvil (`h-16`) y `84px` en escritorio (`md:h-[84px]`)**.
   - **Uniformidad tipográfica:** Todos los enlaces de navegación, el botón de acción y el indicador de racha usan la misma clase `.type-nav` (`16px` / `font-bold`).
   - **Variante `publica` (`LandingPage`):** Logo `Lethics` a la izquierda, enlaces (*Inicio*, *Nosotros*, *Contacto*) con `.type-nav` y botón primario *Iniciar sesión* con `.type-nav` a la derecha; menú desplegable accesible en móvil (`aria-expanded`, `aria-controls`).
   - **Variante `plataforma` (`(plataforma)`):** Logo `Lethics` a la izquierda (navega al Dashboard), enlaces (*Curso*, *Historial*, *Proyecto y Examen*, *Manual*) con `.type-nav` y `aria-current="page"` al centro, y bloque derecho con racha diaria (`.type-nav`, texto `#8A5300` sobre `#FFEBC2` + ícono fuego `#FFB006`) y acceso a `/perfil` (`44x44px` mínimo).
   - **Enlace de salto:** Incluye un enlace oculto *"Saltar al contenido principal"* (`#contenido-principal`) visible al navegar con teclado (WCAG 2.4.1).
2. **Retroalimentación Uniforme:** Todos los errores, avisos de conectividad o confirmaciones usan un único componente estándar de **Banner / Toast (Sonner)** y **Modal**, evitando alertas nativas del navegador.
3. **Iconografía de Estado de Módulos:** Representación visual uniforme para los cuatro estados: *Pendiente*, *En progreso*, *Completado* y *Bloqueado* (ícono de candado).

## 6. Flujo Completo de Pantallas
1. **Entrada y Autenticación:**
   `LandingPage` -> `InicioSesion` / `Registro` (flujo en 3 pasos) / `Recuperación de contraseña` -> `Verificar correo` (temporizador de 5 minutos y reenvío).
2. **Panel Principal (Dashboard):**
   `Home/Curso` muestra el avance global, botón de acción principal (*Iniciar / Reanudar curso*) y el mapa secuencial de los **5 módulos**.
3. **Detalle y Flujo Interno por Módulo (`[moduloId]`):**
   `CursoInfo` (descripción y plan de estudios) -> `Lección` (material en solo lectura con autoguardado automático) -> `Flashcards` (repaso interactivo con giro 3D y barajado) -> `Simulador` (caso ético con retroalimentación cualitativa de IA) -> `Cuestionario` (opción múltiple, mínimo 70%) -> `Resultado de Cuestionario`.
4. **Cierre del Curso y Seguimiento:**
   `Proyecto Final` (habilitado al 100% de los 5 módulos) -> `Examen Final` (habilitado tras entregar el proyecto) -> `Historial` (listado filtrable + gráfica de curva de mejora) + `Perfil estudiante` + `Manual de usuario`.

## 7. Adaptación Responsiva (Móvil vs. Escritorio)
Tomando como base las vistas diseñadas en Figma (`440x956` en móvil y `1728px` en escritorio) y aplicando *mobile-first* desde `320px`:

- **Encabezado:** En escritorio ocupa `84px` de alto con contenedor pill uniforme; en móvil se compacta a `64px` manteniendo siempre visibles el logo `Lethics` y las acciones principales sin desbordamiento horizontal.
- **Pantallas de Autenticación (`InicioSesion`, `Registro`, `Recuperación`):** En escritorio usan diseño dividido; en móvil pasan a una sola columna centrada (`px-4`), priorizando campos táctiles amplios.
- **Home/Curso (Dashboard):** En escritorio muestra la portada de resumen arriba y los módulos en grilla; en móvil todo se apila verticalmente (`flex-col`) con tarjetas de ancho completo (`100%`).
- **Vistas de Trabajo (`CursoInfo`, `Lección`, `Flashcards`, `Simulador`, `Cuestionario`):**
  - En escritorio incluyen un contenedor lateral izquierdo (`110px`) de guía/pasos junto al área de contenido.
  - En móvil (`< 1024px`) el contenedor lateral se transforma en una barra superior compacta con controles táctiles accesibles.

## 8. Estándares de Accesibilidad WCAG 2.1 AA
Todas las vistas y componentes nuevos o modificados deben cumplir estos criterios verificables:
1. **Contraste de Color (1.4.3 / 1.4.11):** Ratio mínimo `4.5:1` para texto normal (`< 24px`), `3:1` para texto grande (`>= 24px` o `>= 18.66px` bold) y `3:1` para bordes de controles e íconos informativos.
2. **Navegación por Teclado y Foco Visible (2.1.1 / 2.4.7):** Todo elemento interactivo es alcanzable con `Tab` y muestra un anillo de foco visible (`:focus-visible` en `#3E4B8F`).
3. **Saltar Bloques (2.4.1):** Enlace *"Saltar al contenido principal"* en la plantilla de Navbar apuntando a `<main id="contenido-principal">`.
4. **Áreas Táctiles (2.5.8):** Todos los botones, enlaces de navegación y opciones de respuesta tienen una altura mínima de `44px` (`48px` recomendado en móvil).
5. **Semántica y ARIA (1.3.1 / 4.1.2):** Uso correcto de `<header>`, `<nav aria-label="...">`, `<main>`, `<footer>`, `aria-current="page"` en enlaces activos, `aria-expanded` en acordeones/menús y `aria-hidden="true"` en íconos decorativos.
6. **Reducción de Movimiento (2.3.3):** Todas las animaciones (incluyendo flashcards 3D y transiciones CSS) respetan `prefers-reduced-motion: reduce`.
