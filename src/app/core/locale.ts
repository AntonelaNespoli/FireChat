import { computed, effect, Injectable, signal } from "@angular/core";
import * as welcome from "../features/welcome/translations";
import * as chat from "../features/chat/translations";
const es = { ...welcome.es, ...chat.es };
const en = { ...welcome.en, ...chat.en };
@Injectable({ providedIn: "root" })
export class Locale {
  lang = signal<"es" | "en">(
    localStorage.getItem("lang") === "en" ? "en" : "es",
  );
  dark = signal(localStorage.getItem("dark") === "true");
  t = computed(() => (this.lang() === "es" ? es : en));
  constructor() {
    effect(() => {
      document.documentElement.lang = this.lang();
      document.body.classList.toggle("dark", this.dark());
      localStorage.setItem("lang", this.lang());
      localStorage.setItem("dark", String(this.dark()));
    });
  }
}
