# Diario de campo

*Inspirado en el diario de Arthur Morgan.* · *Field Journal — inspired by Arthur Morgan's journal.*

Una aplicación web estática con dos mitades:

1. **Un diario digital**: entradas con fotos, dibujos y documentos, guardadas en tu
   navegador. Tiene un asistente de redacción opcional (Claude, de Anthropic), apagado
   por defecto.
2. **Una guía para llevar un diario de papel**: qué escribir, cómo dibujarlo, cómo
   repartirlo en la página, materiales y técnicas.

La interfaz está en español e inglés. Funciona sin conexión una vez cargada (PWA) y se
publica en GitHub Pages sin servidor.

> Proyecto de fans, sin relación con Rockstar Games. Las guías describen ideas con
> palabras propias y esquemas originales; no reproducen páginas, dibujos ni textos del
> juego.

## Secciones

| Sección | Qué hace |
|---|---|
| Mi diario | Libro paginado con todas las entradas, índice con búsqueda y modo lectura. |
| Crear entrada | Texto libre o preguntas guiadas; adjuntos (foto, cámara, dibujo, archivo); borradores automáticos; historial de versiones. |
| Explorar recuerdos | Línea del tiempo, personas, lugares, etiquetas, categorías, destacados, fotos y dibujos. |
| Mi diario físico | Elegir cuaderno, materiales (con lista de los que tienes), encuadernación artesanal, envejecer papel de forma segura, qué escribir, el hábito. |
| Aprender a escribir | Técnicas, 15 ejercicios y recursos para variar. |
| Aprender a dibujar | 30 ejercicios por niveles con referencia paso a paso. |
| Diseñar una página | Editor de la hoja en milímetros: plantillas, bloques, fotos, estimación de palabras, impresión a tamaño real y SVG. |
| Inspiración y referencias | Qué se puede aprender de ese tipo de diario y cómo adaptarlo. |
| Mi progreso | Calendario, ejercicios, reto semanal y páginas pasadas a papel. |
| Configuración | Apariencia, idioma, categorías, asistente, copias de seguridad, almacenamiento. |

## Desarrollo

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # genera dist/
npm run preview   # sirve dist/ para probar el resultado
```

Con el servidor de desarrollo, `#/diario?muestra=1` muestra entradas de ejemplo (no se
incluyen en el build).

Estructura principal:

```
src/
  app/         estructura (mesa, libro, pestañas), PWA, recordatorios
  core/        router por hash, eventos, utilidades DOM, secciones
  i18n/        textos en español e inglés
  storage/     IndexedDB con migraciones
  entries/     entradas, versiones, categorías, diferencias
  media/       imágenes (compresión, miniaturas) y adjuntos
  drawing/     lienzo de dibujo
  content/     contenido de las guías
  guides/      guía para pasar una entrada al cuaderno, ideas de dibujo
  designer/    plantillas y diseños de página
  ai/          asistente (Claude) y comprobación de fidelidad
  export/      copias de seguridad e impresión
  views/       una carpeta por sección
proxy/         Worker de Cloudflare para el asistente (opcional)
public/        service worker, manifiesto, iconos
```

## Publicar en GitHub Pages

La app usa rutas relativas (`base: './'`) y navegación por `#`, así que funciona en
cualquier ruta, por ejemplo `https://TU-USUARIO.github.io/diario-de-campo/`.

### Opción A: GitHub Actions (recomendada)

1. Crea un repositorio y sube el proyecto (sin `node_modules` ni `dist`; ya están en
   `.gitignore`):

   ```bash
   git remote add origin https://github.com/TU-USUARIO/diario-de-campo.git
   git push -u origin main
   ```

2. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada `push` a `main` compila y publica con `.github/workflows/deploy.yml`. La
   dirección aparece en la pestaña **Actions** y en **Settings → Pages**.

### Opción B: subir `dist` a mano

1. `npm run build`.
2. Sube **el contenido** de `dist/` (no la carpeta) a una rama, por ejemplo `gh-pages`,
   o a la carpeta `/docs` de `main`.
3. **Settings → Pages → Source: Deploy from a branch** y elige esa rama/carpeta.

Tras publicar una versión nueva, quien tenga la app abierta verá el aviso
«Hay una versión nueva del diario» y decide cuándo actualizar.

## Tus datos

- Todo se guarda **en el navegador de cada dispositivo** (IndexedDB). No hay cuentas
  ni servidor: nadie más ve tus entradas.
- Las preferencias pequeñas (idioma, tamaño de letra…) van en `localStorage`.
- Actualizar la app **no borra datos**: la base de datos usa migraciones por versión y
  el service worker solo guarda archivos de la aplicación.
- Si borras los datos del sitio en el navegador, el diario se pierde. Por eso:
  - **Configuración → Tus datos → Descargar copia completa** genera un `.json` con
    todo, incluidas las imágenes. **Importar una copia** permite combinar o reemplazar.
  - La app recuerda hacer copia cada 14 días (configurable).
  - Se puede pedir al navegador que conserve los datos (almacenamiento persistente).
- **Imprimir o guardar en PDF**: desde Configuración → Tus datos (todo el diario) o con
  «Imprimir» en cada entrada; usa el diálogo de impresión del navegador.

## El asistente (opcional)

Usa Claude, de Anthropic. Está **apagado por defecto** y el diario funciona entero sin él.

- Solo envía la entrada que estás editando, cuando pulsas un botón, y antes muestra
  exactamente qué se enviará.
- Las instrucciones le prohíben inventar personas, lugares, conversaciones, cifras o
  sentimientos. Además, el diario revisa la respuesta y avisa si aparecen nombres,
  citas o cifras que no estaban en lo que escribiste.
- Nunca reemplaza texto escrito o editado por ti sin preguntar, y guarda la versión
  anterior en el historial.
- Las copias de seguridad no incluyen claves ni tokens.

### Conexión

- **Mi proxy (recomendado)**: un Cloudflare Worker gratuito guarda la clave en el
  servidor. Instrucciones en [`proxy/README.md`](proxy/README.md).
- **Clave directa (avanzado)**: la clave se queda en el navegador. **Ningún
  almacenamiento del navegador protege una clave**, ni `localStorage`, ni
  `sessionStorage`, ni IndexedDB: cualquiera con acceso a ese navegador o una extensión
  puede leerla. Por defecto solo dura mientras la pestaña está abierta. Úsala solo en
  un dispositivo personal y con una clave de gasto limitado.

Modelos disponibles: Claude Opus 5.5 (por defecto), Sonnet 5.5 y Haiku 5.5. Las
peticiones piden la respuesta en JSON con esquema y activan el *fallback* del servidor
de Anthropic por si un modelo rechaza un texto por error.

## Seguridad

- En el build se añade una política de seguridad de contenido (CSP): solo scripts
  propios, sin `eval`, imágenes locales o `blob:`. `connect-src` permite `https:`
  porque la dirección del proxy la elige cada usuario.
- Sin dependencias en tiempo de ejecución salvo las tipografías (licencia OFL,
  alojadas en la propia app) y el SDK de Anthropic, que solo se carga si usas el
  asistente.

## Licencias

- Tipografías IM Fell English, Kalam y Caveat: SIL Open Font License, vía
  [Fontsource](https://fontsource.org).
- Texturas, iconos y dibujos de referencia: originales de este proyecto.
