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
  readonly languages = [
    { code: "es", name: "Español" },
    { code: "en", name: "English" },
  ] as const;
  theme() {
    this.ui.dark.update((x) => !x);
  }
}
