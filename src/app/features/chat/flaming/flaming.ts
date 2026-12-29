import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  effect,
  viewChild,
  ElementRef,
} from "@angular/core";
import { Guide } from "../data-access/guide";
import { Locale } from "../../../core/locale";
import { Icon } from "../../../shared/ui/icon";
import { Bubble } from "../bubble";
import { copy, flow } from "./flow";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./flaming.css",
  selector: "fc-flaming",
  imports: [Icon, Bubble],
  providers: [Guide],
  templateUrl: "./flaming.html",
})
export class Flaming {
  guide = inject(Guide);
  ui = inject(Locale);
  t = this.ui.t;
  words = computed(() => copy[this.ui.lang()]);
  options = computed(() => flow[this.guide.entries().at(-1)?.topic ?? "start"]);
  box = viewChild.required<ElementRef<HTMLElement>>("box");
  constructor() {
    effect(() => {
      this.guide.entries();
      const el = this.box().nativeElement;
      requestAnimationFrame(() => (el.scrollTop = el.scrollHeight));
    });
  }
}
