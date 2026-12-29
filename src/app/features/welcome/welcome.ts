import {
  ChangeDetectionStrategy,
  Component,
  signal,
  inject,
} from "@angular/core";
import { ReactiveFormsModule, FormControl, Validators } from "@angular/forms";
import { Session } from "../../core/session";
import { Locale } from "../../core/locale";
import { Avatar, avatarCount } from "../../shared/ui/avatar";
import { Icon } from "../../shared/ui/icon";
import { Preferences } from "../../shared/ui/preferences";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./welcome.css",
  selector: "fc-welcome",
  imports: [ReactiveFormsModule, Avatar, Icon, Preferences],
  templateUrl: "./welcome.html",
})
export class Welcome {
  session = inject(Session);
  t = inject(Locale).t;
  alias = new FormControl("", {
    nonNullable: true,
    validators: [
      Validators.pattern(/\S/),
      Validators.required,
      Validators.maxLength(24),
    ],
  });
  avatar = signal(Math.floor(Math.random() * avatarCount));
  next() {
    this.avatar.update((n) => (n + 1) % avatarCount);
  }
  submit() {
    if (this.alias.valid)
      void this.session.enter(this.alias.value.trim(), this.avatar());
  }
}
