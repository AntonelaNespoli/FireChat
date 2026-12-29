import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { Locale } from "../../core/locale";
import { Room } from "./data-access/room";
import { Icon } from "../../shared/ui/icon";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./composer.css",
  selector: "fc-composer",
  imports: [ReactiveFormsModule, Icon],
  templateUrl: "./composer.html",
})
export class Composer {
  t = inject(Locale).t;
  room = inject(Room);
  draft = new FormControl("", { nonNullable: true });
  picker = signal(false);
  pending = signal(false);
  failed = signal(false);
  add(symbol: string) {
    const next = this.draft.value + symbol;
    if (next.length <= 500) this.draft.setValue(next);
    this.picker.set(false);
  }
  async submit() {
    const text = this.draft.value.trim();
    if (!text || text.length > 500 || this.pending()) return;
    this.failed.set(false);
    this.pending.set(true);
    this.picker.set(false);
    try {
      await this.room.send(text);
      this.draft.reset();
    } catch {
      this.failed.set(true);
    } finally {
      this.pending.set(false);
    }
  }
}
