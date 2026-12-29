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
  imports: [Icon, Avatar],
  templateUrl: "./sidebar.html",
})
export class Sidebar {
  session = inject(Session);
  t = inject(Locale).t;
  bot = input.required<boolean>();
  unread = input.required<number>();
  select = output<boolean>();
  next(id: number) {
    void this.session.changeAvatar((id + 1) % avatarCount);
  }
  leave() {
    if (confirm(this.t().confirm)) void this.session.leave();
  }
}
