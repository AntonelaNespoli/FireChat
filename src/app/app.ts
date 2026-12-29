import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { Session } from "./core/session";
import { Welcome } from "./features/welcome/welcome";
import { Chat } from "./features/chat/chat";

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: "fire-chat",
  imports: [Welcome, Chat],
  template: "@if(session.current()){<fc-chat/>}@else{<fc-welcome/>}",
})
export class App {
  session = inject(Session);
}
