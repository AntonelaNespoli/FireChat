import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  ElementRef,
  viewChild,
  effect,
} from "@angular/core";
import { Locale } from "../../core/locale";
import { Room } from "./data-access/room";
import { Bubble } from "./bubble";
import { Icon } from "../../shared/ui/icon";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./message-list.css",
  selector: "fc-messages",
  imports: [Bubble, Icon],
  templateUrl: "./message-list.html",
})
export class MessageList {
  room = inject(Room);
  ui = inject(Locale);
  t = this.ui.t;
  box = viewChild.required<ElementRef<HTMLElement>>("box");
  newer = signal(false);
  private last = "";
  private follow = true;
  private anchor?: number;
  constructor() {
    effect(() => {
      const last = this.room.messages().at(-1);
      const el = this.box().nativeElement;
      if (!last || this.room.hidden) return;
      const changed = this.last !== last.id;
      this.last = last.id;
      if (!changed) return;
      if (this.follow || last.mine)
        requestAnimationFrame(() => this.bottom(el));
      else this.newer.set(true);
    });
  }
  date(d: Date) {
    return d.toDateString() === new Date().toDateString()
      ? this.t().today
      : d.toLocaleDateString(this.ui.lang());
  }
  time(d: Date) {
    return d.toLocaleTimeString(this.ui.lang(), {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  bottom(el: HTMLElement) {
    el.scrollTop = el.scrollHeight;
    this.newer.set(false);
    this.follow = true;
    this.room.unread.set(0);
  }
  scroll(el: HTMLElement) {
    if (this.room.hidden || this.anchor !== undefined) return;
    this.follow = el.scrollHeight - el.clientHeight - el.scrollTop < 32;
    if (this.follow) {
      this.newer.set(false);
      this.room.unread.set(0);
    }
    if (el.scrollTop < 12 && this.room.more()) void this.load(el);
  }
  async load(el: HTMLElement) {
    const first = el.querySelector<HTMLElement>("fc-bubble, .event");
    if (!first || this.anchor !== undefined) return;
    this.anchor = first.getBoundingClientRect().top;
    await this.room.earlier();
    requestAnimationFrame(() => {
      if (this.anchor !== undefined)
        el.scrollTop += first.getBoundingClientRect().top - this.anchor;
      this.anchor = undefined;
    });
  }
}
