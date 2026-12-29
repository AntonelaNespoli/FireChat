import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { icons } from "./icons";
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: "fc-icon",
  templateUrl: "./icon.html",
})
export class Icon {
  icons = icons;
  name = input.required<keyof typeof icons>();
  size = input(20);
}
