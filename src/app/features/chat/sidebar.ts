import { RoomPicker } from "./rooms/room-picker";
import { PrivateRooms } from "./data-access/private-rooms";
import { roomLabels } from "./rooms/labels";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from "@angular/core";
import { Session } from "../../core/session";
import { Locale } from "../../core/locale";
import { Avatar, avatarCount } from "../../shared/ui/avatar";
import { Icon } from "../../shared/ui/icon";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./sidebar.css",
  selector: "fc-sidebar",
  imports: [RoomPicker, Icon, Avatar],
  templateUrl: "./sidebar.html",
})
export class Sidebar {
  rooms = inject(PrivateRooms);
  labels = roomLabels();
  openRoom = output<string>();
  async signOut() {
    try {
      await this.rooms.run({ action: "logout" });
    } catch {
      /* Keep the dialog open for retry. */
    }
  }
  session = inject(Session);
  t = inject(Locale).t;
  bot = input.required<boolean>();
  unread = input.required<number>();
  select = output<boolean>();
  next(id: number) {
    void this.session.changeAvatar((id + 1) % avatarCount);
  }
}
