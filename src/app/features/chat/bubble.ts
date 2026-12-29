import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { Avatar } from "../../shared/ui/avatar";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./bubble.css",
  selector: "fc-bubble",
  imports: [Avatar],
  templateUrl: "./bubble.html",
})
export class Bubble {
  mine = input(false);
  bot = input(false);
  avatar = input(0);
  name = input("");
}
