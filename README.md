<p align="center">
  <img src="./public/images/banner-readme.png" alt="Invitación Digital de Casamiento — Inés & Ronaldo · Edición Burdeo" width="100%" />
</p>

# Invitación Digital de Casamiento — Inés & Ronaldo

Invitación web interactiva _mobile-first_ con escenario panorámico exclusivo para escritorio, desarrollada en **paleta Burdeo, Champagne, Arena y Marfil** para el casamiento de **Inés & Ronaldo** (**Sábado 13 de Febrero, 2027**).

Construida con **React 18 (JSX) + Vite 6 + Tailwind CSS + Framer Motion + Lenis + Swiper 3D Coverflow + Google Apps Script (Google Sheets)**.

---

## Características principales

- **Preloader + Sobre 3D realista con música:**
  - Pantalla de carga en papel marfil (`#F3ECE2`) con corazón burdeo latiendo (`#6A2931`), halo arena (`#C6B7A2`) y precarga de recursos críticos.
  - **Sobre 3D físico secuencial** ([`src/components/sections/Envelope3D.jsx`](src/components/sections/Envelope3D.jsx)): rotura de sello de lacre con destellos → rotación 3D real de solapa hacia afuera (`rotateX: +180deg`) con cambio dinámico de profundidad Z → extracción suave de la carta interior → lluvia de confeti burdeo/dorado.
  - Desbloqueo garantizado de **`Perfect — Ed Sheeran`** (`public/audio/cancion-boda.mp3`) con _fade-in_ progresivo (`0` → `0.65`), opción de **Ingresar sin música**, botón flotante con ecualizador de 4 barras y pausa automática al cambiar de pestaña o bloquear el celular.
- **Doble experiencia: Mobile-First + Escenario Panorámico en PC:**
  - **Móvil y Tablet:** columna editorial centrada (`max-w-[460px]`), fondo fijo compatible con iOS Safari (capa `fixed` dedicada, sin `background-attachment: fixed`), pétalos cayendo, ondas orgánicas SVG con guirnaldas continuas entre secciones y ramos reactivos al scroll.
  - **Computadora (`>= 1024px` con puntero fino):** [`DesktopAmbientCanvas.jsx`](src/components/ui/DesktopAmbientCanvas.jsx) agrega _spotlight_ champagne que sigue al mouse, ramos laterales con doble parallax (cursor + scroll), bokeh cinematográfico, monograma editorial izquierdo (`I & R · Febrero · 2027`) y **barra de navegación lateral derecha con riel de progreso** que se oculta/reaparece animada al abrir cualquier panel.
- **Secciones e interacciones sin modales bruscos (`BottomSheet` / `SideDrawer`):**
  - Todos los paneles se montan vía `createPortal` en [`InteractiveSheet.jsx`](src/components/ui/InteractiveSheet.jsx) (**BottomSheet** arrastrable desde la cabecera en celular y **SideDrawer** lateral en PC) con scroll interno libre, bloqueo de scroll de fondo e indicador animado _"Deslizá para ver más"_.
  - **Cuenta regresiva** en tiempo real con animación _flip_ numérica.
  - **Ceremonia, Celebración y Calendario interactivo** de **Febrero 2027** (día **13** resaltado) con acceso directo a **Google Calendar** y Google Maps.
  - **Retratos de nuestro amor:** carrusel **Polaroid 3D Coverflow** (`Swiper`).
  - **Dress Code en formato Traje y Vestido** (`Elegante / Formal`): tarjetas ilustradas para _Ellos · Traje_ y _Ellas · Vestido_, con colores reservados para la novia (_Blanco puro_, _Marfil / Crudo_) y para el novio (_Burdeo / Vino_).
  - **Mesa de Regalos (Tenpo Chile):** tarjeta estructurada para **Banco Prepago Tenpo · Cuenta Vista** (`Inés Paula Alarcón Reyes`, RUT `21.870.836-6`, cuenta `111121870836`, correo `inespaula70@gmail.com`) con copiado en 1 clic (**Copiar cuenta**, **Copiar RUT**, **Copiar correo** y **Copiar todos los datos**).
  - **Confirmación de Asistencia (RSVP) + Sugerencia de Música:**
    - Aviso cálido de **Celebración sin niños · Solo adultos**.
    - Tope estricto de **máximo 2 acompañantes** (`1` titular + hasta `2` inputs individuales = `3` personas máximo).
    - **Validación en tiempo real de nombres reales:** acepta mayúsculas/minúsculas y capitaliza automáticamente (_"martina gomez"_ → _"Martina Gomez"_), exige nombre y apellido reales, bloquea teclazos/números/duplicados y **actualiza la misma fila en Google Sheets (Upsert)** si la persona vuelve a confirmar o modifica sus acompañantes.
    - Selector desplegable personalizado [`EditorialSelect.jsx`](src/components/ui/EditorialSelect.jsx) para restricciones alimentarias (_Estándar_, _Celíaco_, _Vegetariano_, _Vegano_, _Otro_).

---

## Sistema de Diseño (Paleta Burdeo)

| Token        | HEX       | Rol visual                                                   |
| :----------- | :-------- | :----------------------------------------------------------- |
| `burdeo-950` | `#2A0C12` | Fondo ambiental nocturno en escritorio                       |
| `burdeo-900` | `#531B24` | Títulos principales, botones primarios, sello de lacre       |
| `burdeo-700` | `#6A2931` | Estados hover, corazón animado, medallones e íconos          |
| `arena`      | `#C6B7A2` | Filetes editoriales, bordes de tarjetas y detalles metálicos |
| `champagne`  | `#E7D8C3` | Papel del sobre, badges suaves y acentos luminosos           |
| `marfil`     | `#F3ECE2` | Superficie principal de lectura, tarjetas y marcos Polaroid  |

---

## Estructura del proyecto

```text
Ines-Ronaldo/
├── google-apps-script/
│   └── Code.gs                       # Backend sin servidor (4 pestañas + Upsert + Lookup)
├── public/
│   ├── audio/
│   │   └── cancion-boda.mp3          # Ed Sheeran — Perfect (optimizado en MP3)
│   ├── images/
│   │   ├── banner-readme.png         # Banner panorámico del repositorio
│   │   ├── og-preview.jpg            # Miniatura 1200x630 (< 150 KB) para WhatsApp
│   │   └── *.webp                    # Sello de lacre, flores burdeo y anillos optimizados
│   ├── apple-touch-icon.png
│   ├── favicon.svg
│   └── icon-192.png
├── scripts/
│   ├── check-sheets.mjs              # Diagnóstico en vivo del endpoint de Google Apps Script
│   ├── generate-banner.mjs           # Generador de og-preview.jpg, banner-readme.png e íconos
│   └── prepare-assets.mjs            # Conversión automática de PNG a WebP con sharp
├── src/
│   ├── components/
│   │   ├── drawers/                  # RsvpForm, MusicSuggest, Gifts, DressCode y Tips
│   │   ├── sections/                 # Preloader, Envelope3D, Hero, Countdown, Eventos, etc.
│   │   ├── ui/                       # InteractiveSheet, EditorialSelect, DesktopAmbientCanvas, etc.
│   │   └── AudioFloatingButton.jsx
│   ├── data/
│   │   └── weddingConfig.js          # Archivo único de configuración del evento
│   ├── hooks/                        # useAudioPlayer, useCountdown, useMediaQuery y useSvgDraw
│   ├── services/                     # sheetsApi.js y calendarUtils.js
│   └── utils/                        # rsvpValidation.js, confetti.js y urlFlags.js
├── tests/
│   ├── rsvpValidation.test.mjs
│   └── sheetsAndCalendar.test.mjs
├── .env.example                      # Plantilla segura sin credenciales
└── package.json
```

---

## Configuración de Google Sheets (Google Apps Script)

1. Creá una hoja de cálculo en Google Drive (ej. **`Casamiento Inés & Ronaldo — Gestión de Invitados`**).
2. Abrí **Extensiones → Apps Script**, pegá el contenido íntegro de [`google-apps-script/Code.gs`](google-apps-script/Code.gs) y ejecutá una vez la función `inicializarPlanilla()` para generar y formatear automáticamente las 4 pestañas:
   - `Resumen_Dashboard`
   - `Confirmaciones`
   - `Solo_Asisten`
   - `Musica`
3. Hacé clic en **Implementar → Nueva implementación → Aplicación web**:
   - **Ejecutar como:** `Yo`
   - **Quién tiene acceso:** **`Cualquier persona`** _(indispensable para que los invitados puedan confirmar desde WhatsApp sin iniciar sesión en Google)_.
4. Copiá la URL terminada en `/exec` dentro de tu archivo `.env` local (protegido por `.gitignore`) y en las **Environment Variables** de Vercel / Netlify:

```env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/TU_DEPLOYMENT_ID/exec
```

---

## Cómo actualizar fotos y datos finales

1. **Datos del evento, horarios, salones o transferencia:** editá únicamente [`src/data/weddingConfig.js`](src/data/weddingConfig.js).
2. **Fotos reales de los novios:** colocá `hero-pareja.webp` en `public/images/` y las fotos del carrusel en `public/images/galeria/`, listándolas en `weddingConfig.gallery` e incrementando `ASSET_VERSION` para refrescar la caché móvil.
3. **Regenerar el banner y la miniatura de WhatsApp (`og-preview.jpg`):**
   ```bash
   npm run banner:generate
   ```

---

## Comandos disponibles

```bash
npm install              # Instalar dependencias (Node >= 20)
npm run dev              # Iniciar servidor local de desarrollo
npm run assets:prepare   # Optimizar assets gráficos a .webp con sharp
npm run banner:generate  # Generar og-preview.jpg (1200x630), banner-readme.png e íconos
npm run sheets:check     # Verificar permisos públicos y respuesta JSON de Google Sheets
npm test                 # Ejecutar suite completa de tests (validación, Sheets, calendario y SEO)
npm run build            # Compilar versión optimizada de producción en dist/
npm run verify           # Ejecutar tests + build de producción
npm run preview          # Previsualizar el build compilado
```

---

Desarrollado con ❤️ por **[Lautaro.Dev](https://lautarolealdev.com/)**.
