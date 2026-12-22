import {
  Component,
  computed,
  signal,
  input,
  ElementRef,
  viewChild,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { createAvatar } from "@dicebear/core";
import * as style from "@dicebear/adventurer";

const icons = {
  search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0 M16 16l5 5",
  moon: "M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z",
  sun: "M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  reset: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  send: "M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3",
  smile:
    "M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M8 10h.3m7.4 0h.3M8 15q4 4 8 0",
  back: "M20 12H4m7-7-7 7 7 7",
  check: "M1 13l5 5L17 6m-7 9 3 3L23 7",
  close: "M6 6l12 12M6 18 18 6",
};
@Component({
  selector: "fc-icon",
  template:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="paths[name()]"/></svg>',
})
class Icon {
  name = input.required<keyof typeof icons>();
  paths = icons;
}

interface Message {
  text: string;
  mine: boolean;
  time: string;
  image?: boolean;
}
const avatar = (seed: string, color: string) =>
  createAvatar(style, { seed, backgroundColor: [color] }).toDataUri();
function initial() {
  return [
    [
      "Luna Pérez",
      "ffd9a9",
      "¿Ya elegiste la portada del viaje? 🏔️",
      "Sí, estuve probando con los colores del atardecer.",
      "¡Mirá cómo quedó!",
      "Me encanta ese cielo 💜",
      "¿La usamos para la guía de la Patagonia?",
    ],
    [
      "Mateo Silva",
      "b2e1da",
      "Terminé el prototipo. ¿Lo vemos?",
      "¡Dale! ¿A las cuatro?",
      "Perfecto, nos vemos a las cuatro 🙌",
    ],
    [
      "Vera Costa",
      "eccafa",
      "¿Qué estás leyendo estos días?",
      "Un libro de cuentos de viajes.",
      "Después pasame el título 📚",
    ],
    [
      "Nico Torres",
      "c6dcff",
      "¿Salimos a correr mañana?",
      "Sí, en el parque.",
      "¡Llevo el mate! 🧉",
    ],
    [
      "Emilia Ríos",
      "f8c6cd",
      "Ya subí las fotos del finde 📷",
      "¡Gracias! Quedaron buenísimas.",
      "La del lago es mi favorita",
    ],
    [
      "Benja Ruiz",
      "cee7b4",
      "Armé una playlist para el viaje",
      "¿Hay algo de rock nacional?",
      "Obvio, arranca con Soda Stereo 🎧",
    ],
  ].map(([name, color, ...texts], id) => ({
    id,
    name,
    avatar: avatar(name, color),
    online: [0, 1, 4].includes(id),
    unread: id === 1 || id === 3,
    draft: "",
    typing: false,
    messages: texts.map((text, i): Message => ({
      text,
      time: 11 - id + ":" + (20 + i * 2),
      mine: i % 2 === 1,
      image: id === 0 && i === 2,
    })),
  }));
}
const now = () => new Date().toTimeString().slice(0, 5);
@Component({
  selector: "fire-chat",
  imports: [Icon],
  templateUrl: "./chat.html",
})
class Chat {
  rooms = signal(initial());
  selected = signal(0);
  room = computed(() => this.rooms().find((r) => r.id === this.selected())!);
  filter = signal("");
  visible = computed(() =>
    this.rooms().filter((r) =>
      r.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .includes(
          this.filter()
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/\p{M}/gu, ""),
        ),
    ),
  );
  dark = signal(false);
  list = signal(false);
  emoji = signal(false);
  history = viewChild.required<ElementRef<HTMLElement>>("history");
  editor = viewChild.required<ElementRef<HTMLInputElement>>("editor");
  timers = new Map<number, number>();
  scroll() {
    requestAnimationFrame(() => {
      const box = this.history().nativeElement;
      box.scrollTop = box.scrollHeight;
    });
  }
  open(id: number) {
    this.selected.set(id);
    this.room().unread = false;
    this.list.set(false);
    this.emoji.set(false);
    this.scroll();
  }
  add(symbol: string) {
    const r = this.room();
    if (r.draft.length + symbol.length <= 500) r.draft += symbol;
    this.emoji.set(false);
    this.editor().nativeElement.focus();
  }
  send() {
    const r = this.room(),
      text = r.draft.trim();
    if (!text || text.length > 500) return;
    r.messages.push({ mine: true, text, time: now() });
    r.draft = "";
    r.typing = true;
    this.emoji.set(false);
    this.promote(r.id);
    this.scroll();
    this.editor().nativeElement.focus();
    clearTimeout(this.timers.get(r.id));
    this.timers.set(
      r.id,
      window.setTimeout(() => {
        const answers = [
          "¡Me encanta la idea! ✨",
          "Dale, lo vemos juntos 🙌",
          "¡Gracias por contarme!",
          "Anotado 😊",
        ];
        const reply = /^hola\b/i.test(text)
          ? "¡Hola! ¿Cómo va? 👋"
          : text.endsWith("?")
            ? "¡Sí, de una!"
            : answers[r.messages.length % answers.length];
        r.messages.push({ mine: false, text: reply, time: now() });
        r.typing = false;
        r.unread = this.selected() !== r.id || this.list();
        this.promote(r.id);
        if (!r.unread) this.scroll();
      }, 1400),
    );
  }
  promote(id: number) {
    this.rooms.update((all) => [
      all.find((r) => r.id === id)!,
      ...all.filter((r) => r.id !== id),
    ]);
  }
  reset() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers.clear();
    this.selected.set(0);
    this.rooms.set(initial());
    this.filter.set("");
    this.open(0);
  }
}
bootstrapApplication(Chat).catch(console.error);
