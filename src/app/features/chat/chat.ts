import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { Locale } from "../../core/locale";
import { Preferences } from "../../shared/ui/preferences";
import { Icon } from "../../shared/ui/icon";
import { Room } from "./data-access/room";
import { Composer } from "./composer";
import { Flaming } from "./flaming/flaming";
import { MessageList } from "./message-list";
import { Sidebar } from "./sidebar";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./chat.css",
  selector: "fc-chat",
  imports: [Sidebar, Icon, Preferences, MessageList, Composer, Flaming],
  providers: [Room],
  templateUrl: "./chat.html",
})
export class Chat {
  t = inject(Locale).t;
  room = inject(Room);
  menu = signal(false);
  bot = signal(false);
  list = viewChild.required(MessageList);
  private position: number | null = null;
  show(bot: boolean, menu = false) {
    const list = this.list(),
      box = list.box().nativeElement;
    if (!this.room.hidden)
      this.position =
        box.scrollHeight - box.clientHeight - box.scrollTop < 32
          ? null
          : box.scrollTop;
    this.bot.set(bot);
    this.menu.set(menu);
    this.room.hidden = bot || menu;
    if (!this.room.hidden)
      requestAnimationFrame(() => {
        if (this.position === null) list.bottom(box);
        else box.scrollTop = this.position;
      });
  }
}
