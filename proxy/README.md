# Proxy del asistente (Cloudflare Worker)

El asistente de *Diario de campo* es opcional. Si quieres usarlo, la forma segura es
este pequeño proxy: guarda tu clave de Anthropic **en el servidor** y la página solo
le envía las peticiones. La clave nunca llega al navegador.

```
navegador ──(token del proxy)──▶ Worker ──(clave de Anthropic)──▶ api.anthropic.com
```

El proxy:

- solo acepta `POST /v1/messages` desde los orígenes que tú permitas (`ALLOWED_ORIGINS`);
- exige el token compartido `PROXY_TOKEN` (si lo defines);
- solo deja usar los modelos de `ALLOWED_MODELS` y limita `max_tokens` (`MAX_TOKENS`);
- quita herramientas y streaming, para que no sirva para otra cosa;
- no guarda nada: reenvía la petición y devuelve la respuesta.

## Requisitos

- Una cuenta gratuita de Cloudflare.
- Una cuenta en la Claude Console (https://platform.claude.com) con saldo y una clave
  de API. Recomendación: crea una clave solo para esto y pon un límite de gasto
  mensual en la consola.
- Node.js 18 o superior.

## Pasos

1. Edita `wrangler.toml` y cambia `TU-USUARIO` por tu usuario de GitHub:

   ```toml
   ALLOWED_ORIGINS = "https://TU-USUARIO.github.io"
   ```

   El origen es solo el dominio, sin la ruta del repositorio. Añade
   `http://localhost:5173` (separado por coma) solo si vas a probar en local.

2. Desde esta carpeta (`proxy/`), inicia sesión y guarda los secretos:

   ```bash
   npx wrangler login
   npx wrangler secret put ANTHROPIC_API_KEY
   npx wrangler secret put PROXY_TOKEN
   ```

   Para `PROXY_TOKEN` inventa una cadena larga y aleatoria (por ejemplo, la salida de
   `node -e "console.log(crypto.randomUUID())"`).

3. Publica el Worker:

   ```bash
   npx wrangler deploy
   ```

   Wrangler te mostrará una dirección como
   `https://diario-de-campo-proxy.TU-CUENTA.workers.dev`.

4. En el diario: **Configuración → Asistente → Conexión: Mi proxy**. Pega la dirección
   y el token, elige el modelo y pulsa **Probar conexión**.

## Sobre el token

El token impide que cualquiera que encuentre la dirección del Worker lo use, pero se
guarda en el navegador, así que no es un secreto fuerte: quien tenga acceso a tu
navegador puede verlo. Por eso el proxy además restringe orígenes, modelos y tamaño, y
conviene poner un límite de gasto a la clave. Si sospechas que alguien lo usa, cambia
el token con `npx wrangler secret put PROXY_TOKEN`.

## Qué se envía

Solo cuando pulsas un botón del asistente, y después de confirmar la vista previa:
el texto de la entrada que estás editando (y, si lo marcas, tres entradas recientes
como referencia de estilo). Nunca se envían fotos, dibujos ni notas privadas.
