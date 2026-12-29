export const flow = {
  start: ["who", "how"],
  who: ["tech", "how", "start"],
  how: ["features", "tech", "history", "start"],
  features: ["how", "history", "start"],
  tech: ["privacy", "history", "start"],
  history: ["privacy", "start"],
  privacy: ["tech", "start"],
} as const;
export type Topic = keyof typeof flow;
type Copy = Record<Topic, [string, string]>;
export const copy: Record<"es" | "en", Copy> = {
  es: {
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
      "Conversá en la sala, cambiá tu avatar y probá el tema oscuro. Desplazate hacia arriba para leer mensajes anteriores.",
    ],
    tech: [
      "¿Qué tecnologías usás?",
      "Angular muestra la conversación, Firebase Auth identifica cada sesión y Firestore sincroniza los mensajes. Esta versión usa emuladores locales.",
    ],
    history: [
      "¿Cómo se guardan los mensajes?",
      "La sala muestra los últimos 30 mensajes y carga los anteriores al subir. Todos los participantes pueden leerlos. Mis respuestas se guardan en tu sesión mediante el tema elegido.",
    ],
    privacy: [
      "¿Cómo se protege mi identidad?",
      "Firebase asigna un identificador anónimo. Usá un alias y evitá datos privados. Al salir no podrás recuperar esta identidad.",
    ],
  },
  en: {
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
      "Chat, change your avatar and try dark mode. Scroll up to read earlier messages.",
    ],
    tech: [
      "Which technologies do you use?",
      "Angular displays the conversation, Firebase Auth identifies sessions and Firestore syncs messages. This version uses local emulators.",
    ],
    history: [
      "How are messages stored?",
      "The room shows the latest 30 messages. Scroll up to load more. Everyone in the room can read them. Your guide choices are saved by topic for your session.",
    ],
    privacy: [
      "How is my identity protected?",
      "Firebase assigns an anonymous ID. Use a nickname and avoid private information. Signing out ends access to that identity.",
    ],
  },
};
