# FireChat · Angular 21 + Firebase Emulator Suite

Chat en tiempo real para probar en dos pestañas independientes. Las sesiones anónimas y los mensajes usan emuladores de Firebase en la misma computadora. No requiere una cuenta de Google ni credenciales de producción.

## Inicio local

Requisitos recomendados: Node.js 22.22 o 24, npm y JDK 21 con Java disponible desde la terminal. La primera ejecución descarga Firebase CLI y el emulador de Firestore. En Windows, ejecutá los comandos desde PowerShell en la carpeta del proyecto.

Primera terminal:

```sh
node -v
java -version
npm ci
npm run emulators
```

Cuando Auth y Firestore estén listos en 127.0.0.1 (puertos 9099 y 8181), abrí otra terminal en la misma carpeta:

```sh
npm start
```

Abrí http://localhost:4200 en dos pestañas nuevas, escribiendo la dirección en cada una. Una pestaña duplicada puede copiar la sesión. Usá alias distintos, enviá mensajes y recargá. Al salir, el perfil anónimo no se recupera por alias. Usá datos ficticios. Todas las personas en la sala pueden consultar mensajes anteriores.

Los mensajes sobreviven a una recarga. Para conservar datos locales al detener los emuladores con Ctrl+C, iniciá la primera sesión con `npm run emulators -- --export-on-exit=.emulator-data`. En las siguientes usá `npm run emulators -- --import=.emulator-data --export-on-exit=.emulator-data`. No compartas las exportaciones.

## Arquitectura

- La raíz elige bienvenida o chat según la sesión. Las dos vistas comparten una sola URL.
- El núcleo configura Auth y Firestore exclusivamente para el proyecto local demo-firechat, la sesión por pestaña y las preferencias de idioma y tema.
- La interfaz compartida contiene avatares, iconos y controles de preferencias. Las funcionalidades agrupan sus componentes standalone, estilos y textos tipados.
- La sala combina una escucha de 30 mensajes y consultas paginadas por fecha e ID. Los perfiles se consultan por UID y se guardan en memoria durante la sesión.
- Flaming ofrece respuestas predefinidas. Cada elección identifica una pregunta y su respuesta en ambos idiomas. La vista recupera las 30 últimas elecciones privadas.
- Las reglas locales permiten un perfil propio, mensajes de autoría propia e interacciones privadas. No hay límites de frecuencia ni control de admisión para una exposición pública. No desplegar esta configuración.

## Verificación

Con los servidores locales activos, ejecutá `npx playwright install chromium` y luego `npm test`. Las pruebas escriben datos de prueba, incluidos 65 mensajes para paginación. Usá una sesión de emuladores descartable. Los rechazos de permisos esperados pueden aparecer en el registro. Para verificar compilación ejecutá `npm run build`.

Avatares generados con [DiceBear Adventurer](https://www.dicebear.com/styles/adventurer/), ilustraciones de Lisa Wischofsky adaptadas con fondos y semillas personalizadas bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Tipografía Inter bajo SIL Open Font License.
