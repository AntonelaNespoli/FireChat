# FireChat · Angular 21 + Firebase Emulator Suite

Chat en tiempo real para probar en dos pestañas independientes. Las sesiones anónimas y los mensajes usan emuladores de Firebase en la misma computadora. No requiere una cuenta de Google ni credenciales de producción.

## Instalación

Usá Git, Node.js 22.22 con npm y JDK 21. Angular CLI se instala con el proyecto. Java ejecuta el emulador local de Firestore. No hace falta instalar Firebase CLI globalmente, importar un bundle ni configurar Firebase en la nube.

En Windows, si falta Java, ejecutá en PowerShell

```powershell
winget install --id EclipseAdoptium.Temurin.21.JDK -e
```

Cerrá y volvé a abrir la terminal y el editor para actualizar el PATH. En macOS o Linux podés instalar [Temurin 21](https://adoptium.net/temurin/releases/?version=21). Verificá las versiones antes de continuar.

```sh
node -v
npm -v
java -version
```

Para una instalación nueva, cloná la rama de la demo.

```sh
git clone --branch feat/angular-architecture https://github.com/AntonelaNespoli/FireChat.git
cd FireChat
npm ci
```

Si ya tenés el repositorio, desde la carpeta del proyecto con tus cambios guardados ejecutá

```sh
git fetch origin
git switch feat/angular-architecture
git pull --ff-only
npm ci
```

Desde la raíz, `npm ci` instala Angular y ejecuta automáticamente `postinstall` para instalar las dependencias de Firebase Functions. Cada proyecto conserva su propio `package-lock.json`. Si ya tenías la demo abierta, detené Angular y los emuladores antes de reinstalar.

## Iniciar la demo

Abrí dos terminales en la carpeta que contiene `package.json`. Mantené ambas abiertas durante la demo.

**Terminal 1 · Firebase Auth, Firestore y Functions**

```sh
npm run emulators
```

La primera ejecución necesita internet para descargar Firebase CLI y el emulador de Firestore. Esperá a que aparezca `All emulators ready` y verificá que se hayan cargado `manageRoom` y `cleanRoom`.

**Terminal 2 · Angular**

```sh
npm start
```

## Probar el chat en dos pestañas

1. Abrí [localhost:4200](http://localhost:4200) e ingresá con un alias ficticio y un avatar.
2. Abrí una pestaña nueva y escribí la misma dirección a mano. Ingresá con otro alias. Duplicar una pestaña puede copiar la sesión.
3. En la sala general enviá un mensaje y respondé desde la otra pestaña. Ambos mensajes deben aparecer en tiempo real, sin recargar.
4. Recargá una pestaña para comprobar que conserva la sesión y los mensajes. Si hay más de 30 mensajes, desplazate hacia arriba para cargar los anteriores.
5. Abrí Flaming y elegí una pregunta. La respuesta predefinida solo aparece en esa conversación. Probá también el selector ES/EN y el cambio de tema.
6. Cerrá sesión en una pestaña. La otra debe seguir conectada. El alias no permite recuperar una sesión cerrada.

Todos los participantes de la sala general pueden consultar el historial. Usá solo datos ficticios.

## Probar una sala privada

1. Abrí FireChat en dos pestañas independientes. Escribí la dirección en cada una para evitar copiar la sesión. Entrá con dos alias ficticios.
2. En la primera, elegí **Crear sala**, escribí un nombre y seleccioná un paisaje. Copiá el código de bienvenida. Podés volver a consultarlo desde **Invitar**.
3. En la segunda, elegí **Unirme con código** y pegalo. Comprobá que ambas pestañas muestren dos miembros y un único aviso de ingreso. Quien entra puede leer el historial previo. Compartí el código en privado.
4. Intercambiá mensajes y recargá una pestaña. El historial debe mantenerse sin duplicar el aviso de ingreso. Cambiar de conversación tampoco implica salir.
5. Cerrá sesión como invitado. El creador debe ver el aviso de salida y conservar el historial. Cuando el último miembro abandona la sala se elimina y el código deja de funcionar.
6. Repetí la prueba cerrando sesión como creador primero. La sala sigue abierta para el invitado, que puede abandonarla. Para probar el cierre inmediato, creá otra sala y elegí **Eliminar para todos** como creador.

Cada sesión anónima tiene un UID. Cerrar sesión implica abandonar todas las salas privadas. Reutilizar el alias no recupera tu identidad ni tus permisos. Cerrar la pestaña puede hacerte perder la sesión sin registrar el abandono. Usá Cerrar sesión para salir de todas tus salas.

En **Flaming** podés consultar cómo funcionan las invitaciones, los permisos, los avisos en tiempo real y el cierre de las salas.

Para ver quién pertenece a la sala, tocá el contador del encabezado o elegí **Ver miembros**. Dejá el listado abierto y probá entrar o salir desde otra pestaña. El contador y los avatares deben actualizarse sin recargar. La lista incluye miembros desconectados.

Los códigos tienen 12 caracteres y se pueden pegar con o sin guiones. Compartilos solo con personas de confianza. Quien reciba un código puede reenviarlo. La demo se ejecuta en la misma computadora y no ofrece cifrado de extremo a extremo.

## Solución de problemas

| Síntoma | Qué revisar |
| --- | --- |
| La terminal no reconoce `java` | Reiniciá el editor y verificá que el directorio `bin` del JDK esté en el PATH. En Windows usá `where.exe java`. |
| La bienvenida abre pero falla el ingreso | `npm start` solo inicia Angular. Comprobá en la primera terminal que Auth esté en `127.0.0.1:9099` y Firestore en `127.0.0.1:8181`. Cuando estén listos, recargá e ingresá de nuevo. |
| `manageRoom` devuelve 404 o falta `firebase-admin/app` | Detené los emuladores y ejecutá `npm ci` en la raíz. Si tu entorno desactiva los scripts de instalación, ejecutá también `npm ci --prefix functions`. Reiniciá `npm run emulators` y comprobá que aparezcan `manageRoom` y `cleanRoom` en el registro de Functions (puerto 5001). |
| Puerto ocupado | Revisá si ya hay otra instancia en ejecución. Detené la instancia anterior con Ctrl+C antes de reiniciar. |
| Ambas pestañas muestran el mismo perfil | Abrí una pestaña vacía e ingresá la URL manualmente. |

## Detener la demo y conservar datos

Detené cada proceso con Ctrl+C. Por defecto los datos se pierden al detener los emuladores. Para conservarlos, reemplazá el comando de la terminal 1 desde el primer inicio por

```sh
npm run emulators -- --export-on-exit=.emulator-data
```

Después de la primera exportación, usá

```sh
npm run emulators -- --import=.emulator-data --export-on-exit=.emulator-data
```

Esperá a que termine la exportación antes de cerrar la terminal. No compartas las exportaciones.

## Arquitectura

- La raíz elige bienvenida o chat según la sesión. Las dos vistas comparten una sola URL.
- El núcleo configura Auth, Firestore y Functions exclusivamente para el proyecto local demo-firechat, la sesión por pestaña y las preferencias de idioma y tema.
- La interfaz compartida contiene avatares, iconos y controles de preferencias. Las funcionalidades agrupan sus componentes standalone, estilos y textos tipados.
- La sala combina una escucha de 30 mensajes y consultas paginadas por fecha e ID. La sala escucha cada perfil remoto por UID con onSnapshot. Al cambiar un avatar, se actualizan también los mensajes anteriores. Las escuchas se cancelan al destruir la sala.
- Flaming ofrece respuestas predefinidas. Cada elección identifica una pregunta y su respuesta en ambos idiomas. La guía muestra dos opciones a la vez y reemplaza la elegida. Cada tema se guarda una vez por sesión. La vista omite repeticiones de las últimas 30 elecciones privadas de versiones anteriores.
- Cada sala guarda los UID de sus miembros en un arreglo. Una consulta con `array-contains` alimenta la barra lateral y el contador. Este modelo está pensado para grupos pequeños. La sala general conserva su propia colección.
- La función local `manageRoom` obtiene el UID de Auth y modifica las membresías mediante transacciones. Los avisos de entrada y salida se escriben junto con el cambio de membresía. Las reglas de Firestore verifican quién puede consultar el historial y rechazan avisos falsificados. El código se guarda por separado y solo el creador presente puede consultarlo.
- Al cerrar una sala se retiran la invitación y el permiso de lectura en la misma transacción. Luego `cleanRoom` elimina los mensajes en segundo plano. Las subcolecciones de Firestore no desaparecen automáticamente al borrar el documento padre.
- Se permiten 12 intentos de ingreso por UID por minuto. Esta medida no protege contra la creación de nuevas identidades anónimas. Los emuladores son para pruebas locales. No expongas los puertos ni despliegues esta configuración.

## Verificación

Con los servidores locales activos, ejecutá `npx playwright install chromium` y luego `npm test`. Las pruebas escriben datos de prueba, incluidos 65 mensajes para paginación. Usá una sesión de emuladores descartable. Los rechazos de permisos esperados pueden aparecer en el registro. Para verificar compilación ejecutá `npm run build`.

Avatares generados con [DiceBear Adventurer](https://www.dicebear.com/styles/adventurer/), ilustraciones de Lisa Wischofsky adaptadas con fondos y semillas personalizadas bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Tipografía Inter bajo SIL Open Font License.
