# Mi biblioteca

Esta app personal de lectura es el prototipo de Claude Design convertido en app real para iPhone. Se publica en GitHub Pages.

## Archivos que tienes que subir

Súbelos todos a la raíz del repositorio:

- `index.html`: la app entera.
- `sw.js`: hace que funcione sin conexión.
- `manifest.webmanifest`
- `apple-touch-icon.png`
- `icon-192.png`
- `icon-512.png`
- `icon-maskable-512.png`

## Publicarla

1. Ve a GitHub y crea un repositorio público, por ejemplo `biblioteca`.
2. Pulsa **Add file › Upload files**. Arrastra los 7 archivos y confirma con **Commit changes**.
3. Ve a **Settings › Pages**. En **Source** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Pulsa **Save**.
4. Espera uno o dos minutos. La app estará en `https://TU-USUARIO.github.io/biblioteca/`.
5. Abre esa dirección en el iPhone con **Safari**. Toca **Compartir › Añadir a pantalla de inicio**.

## Actualizar la app más adelante

1. Sube el `index.html` nuevo.
2. Edita `sw.js` y cambia la línea `const VERSION = 'v2.1.1';` por otra versión, por ejemplo `'v2.1.2'`.

La primera vez que abras la app después de subirla, te avisará de que hay una versión nueva. Toca **Actualizar**. Tus datos no se tocan.

Los datos se guardan en el propio iPhone. Si una versión futura cambia su formato, `DATA_VERSION` y `MIGRATIONS` en `index.html` los convierten sin perder nada, y antes la app guarda una copia interna.
