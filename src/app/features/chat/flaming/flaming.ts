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
import { copy, topics, type Topic } from "./flow";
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
  options = computed(() => {
    const slots: Topic[] = topics.slice(0, 2);
    const remaining = topics.slice(2);
    for (const topic of this.guide.entries()) {
      const index = slots.indexOf(topic);
      if (index < 0) {
        const queued = remaining.indexOf(topic);
        if (queued >= 0) remaining.splice(queued, 1);
        continue;
      }
      const next = remaining.shift();
      if (next) slots[index] = next;
      else slots.splice(index, 1);
    }
    return slots;
  });
  box = viewChild.required<ElementRef<HTMLElement>>("box");
  constructor() {
    effect(() => {
      this.guide.entries();
      const el = this.box().nativeElement;
      requestAnimationFrame(() => (el.scrollTop = el.scrollHeight));
    });
  }
}
