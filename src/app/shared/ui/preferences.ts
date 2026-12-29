import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { Locale } from "../../core/locale";
import { Icon } from "./icon";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./preferences.css",
  selector: "fc-preferences",
  imports: [Icon],
  templateUrl: "./preferences.html",
})
export class Preferences {
  ui = inject(Locale);
  toggle() {
    this.ui.lang.update((x) => (x === "es" ? "en" : "es"));
  }
  theme() {
    this.ui.dark.update((x) => !x);
  }
}
