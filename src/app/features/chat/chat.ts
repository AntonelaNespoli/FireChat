import { PrivateRooms } from "./data-access/private-rooms";
import { PrivateChat } from "./rooms/private-chat";
import { roomLabels } from "./rooms/labels";
import { effect } from "@angular/core";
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
  imports: [
    PrivateChat,
    Sidebar,
    Icon,
    Preferences,
    MessageList,
    Composer,
    Flaming,
  ],
  providers: [Room, PrivateRooms],
  templateUrl: "./chat.html",
})
export class Chat {
  rooms = inject(PrivateRooms);
  labels = roomLabels();
  constructor() {
    effect(() => {
      if (this.rooms.removed()) this.show(false);
    });
  }
  t = inject(Locale).t;
  room = inject(Room);
  menu = signal(false);
  bot = signal(false);
  list = viewChild.required(MessageList);
  private position: number | null = null;
  show(bot: boolean, menu = false, id: string | null = null) {
    this.rooms.selected.set(id);
    if (bot || id) this.rooms.removed.set(false);

    const list = this.list(),
      box = list.box().nativeElement;
    if (!this.room.hidden)
      this.position =
        box.scrollHeight - box.clientHeight - box.scrollTop < 32
          ? null
          : box.scrollTop;
    this.bot.set(bot);
    this.menu.set(menu);
    this.room.hidden = bot || menu || !!id;
    if (!this.room.hidden)
      requestAnimationFrame(() => {
        if (this.position === null) list.bottom(box);
        else box.scrollTop = this.position;
      });
  }
}
