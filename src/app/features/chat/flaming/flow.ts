export const topics = [
  "who",
  "how",
  "tech",
  "history",
  "features",
  "privacy",
  "rooms",
  "access",
  "members",
  "events",
  "leaving",
] as const;
export type Topic = (typeof topics)[number];
type Copy = Record<Topic | "start", [string, string]>;
export const copy: Record<"es" | "en", Copy> = {
  es: {
    rooms: [
      "¿Cómo invito a alguien?",
      "Elegí Crear sala, poné un nombre y elegí un paisaje. Copiá el código de bienvenida y compartilo en privado. La otra persona debe elegir Unirme con código. Si ya empezaste a conversar, encontrás el código en Invitar.",
    ],
    access: [
      "¿Quién puede leer mis mensajes?",
      "Al entrar con el código te sumás al grupo y podés leer todo su historial. Las reglas de Firestore verifican la membresía con el UID de Firebase Auth. Compartí el código solo con personas de confianza.",
    ],
    events: [
      "¿Cómo sé quién entra y sale?",
      "Cuando cambia la membresía se guarda un aviso con la hora del servidor. La misma escucha de Firestore que recibe mensajes trae esos avisos en tiempo real. Al recargar seguís en la sala, así que nadie recibe un aviso nuevo.",
    ],
    leaving: [
      "¿Qué pasa si cierro sesión?",
      "Salís de todas tus salas privadas. Volver con el mismo alias te da otro UID. Si creaste una sala y quedan invitados, pueden seguir hablando. Nadie hereda tu permiso para borrarla. La sala se elimina al salir la última persona o cuando su creador la borra.",
    ],
    members: [
      "¿Quién está en mi sala?",
      "Tocá el contador del encabezado. Una consulta de Firestore escucha las salas que incluyen tu UID. Al cambiar los miembros, Angular actualiza la lista y el contador. El listado incluye a quienes estén sin conexión.",
    ],
    start: [
      "Volver al inicio",
      "¡Hola! ¿Cómo estás? 👋 Soy Flaming. ¿Qué te gustaría saber sobre FireChat?",
    ],
    who: [
      "¿Quién sos?",
      "Soy Flaming, tu guía interactiva. Mis respuestas están escritas de antemano y funcionan sin IA.",
    ],
    how: [
      "¿Cómo funciona esto?",
      "Abrí FireChat en otra pestaña e ingresá con otro alias. Escribí en la sala general y vas a ver el mensaje en las dos pestañas al instante.",
    ],
    features: [
      "¿Qué puedo hacer en el chat?",
      "Creá una sala privada o unite con un código. Probá cambiar tu avatar y mirá la otra pestaña. La sala escucha el perfil de cada autor por UID, así que hasta los mensajes anteriores muestran el cambio. Al subir en el chat se cargan páginas de 30 mensajes desde el último documento leído.",
    ],
    tech: [
      "¿Cómo llegan los mensajes en tiempo real?",
      "Cada pestaña usa onSnapshot para escuchar los últimos 30 mensajes en Firestore. Cuando enviás uno, el SDK lo muestra como pendiente. Al confirmar la escritura, Firestore notifica a la otra pestaña. Angular actualiza la vista mediante signals, sin recargar ni consultar cada pocos segundos.",
    ],
    history: [
      "¿Dónde está la base de datos?",
      "Las dos pestañas se conectan al mismo emulador de Firestore en tu equipo. Cada mensaje es un documento con texto, UID del autor y fecha del servidor. Recargar conserva los datos. Al detener el emulador se pierden, salvo que los exportes y vuelvas a importarlos.",
    ],
    privacy: [
      "¿Cómo se protege mi identidad?",
      "Firebase Auth crea un UID anónimo por sesión. Las reglas de Firestore comprueban que coincida con el autor al enviar un mensaje. La sala es compartida, pero solo tu sesión puede leer tus preguntas a Flaming. Al salir perdés ese acceso.",
    ],
  },
  en: {
    rooms: [
      "How do I invite someone?",
      "Choose Create room, name it and pick a landscape. Copy the welcome code and share it privately. The other person selects Join with code. Once the conversation starts, use Invite to find the code again.",
    ],
    access: [
      "Who can read my messages?",
      "Joining with a code makes you a member and gives you access to the full room history. Firestore rules check membership using your Firebase Auth UID. Only share the code with people you trust.",
    ],
    events: [
      "How do I know who joins or leaves?",
      "Each membership change records an event with a server timestamp. The same Firestore listener that receives messages delivers these events in real time. Reloading keeps your membership and creates no extra event.",
    ],
    leaving: [
      "What happens if I sign out?",
      "You leave all private rooms. Reusing your nickname gives you a new UID. If you created a room, remaining guests can keep chatting. Nobody inherits your permission to delete it. The room is deleted when its last member leaves or its creator deletes it.",
    ],
    members: [
      "Who is in my room?",
      "Tap the count above the chat. A Firestore query listens to rooms containing your UID. When membership changes, Angular updates the list and count. Members appear even when offline.",
    ],
    start: [
      "Start over",
      "Hi! How are you? 👋 I’m Flaming. What would you like to know about FireChat?",
    ],
    who: [
      "Who are you?",
      "I’m Flaming, your interactive guide. My answers are scripted and use no AI.",
    ],
    how: [
      "How does this work?",
      "Open FireChat in a new tab and enter another nickname. Send a message in the general room to see it in both tabs instantly.",
    ],
    features: [
      "What can I do here?",
      "Create a private room or join with a code. Change your avatar and watch the other tab. The room listens to each author’s profile by UID, so even older messages reflect the change. Scroll up to load 30 more messages using the oldest loaded document as a cursor.",
    ],
    tech: [
      "How do messages arrive in real time?",
      "Each tab uses onSnapshot to listen for the latest 30 Firestore messages. When you send one, the SDK shows it as pending. Once the write is confirmed, Firestore notifies the other tab. Angular signals update the view without reloading or polling.",
    ],
    history: [
      "Where is the database?",
      "Both tabs connect to the same Firestore emulator on your computer. Each message is a document with text, the author’s UID and a server timestamp. Reloading keeps the data. Stopping the emulator clears it unless you export and import it again.",
    ],
    privacy: [
      "How is my identity protected?",
      "Firebase Auth creates an anonymous UID for each session. Firestore rules check that it matches the author on each new message. The room is shared, but only your session can read your Flaming questions. Signing out ends that access.",
    ],
  },
};
