import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { createAvatar } from "@dicebear/core";
import * as style from "@dicebear/adventurer";
const faces = [
  "Luna Pérez",
  "Mateo Silva",
  "Vera Costa",
  "Nico Torres",
  "Emilia Ríos",
  "Benja Ruiz",
  "Lake",
  "Sun",
].map((seed, i) =>
  createAvatar(style, {
    seed,
    backgroundColor: [
      [
        "ffd9a9",
        "b2e1da",
        "eccafa",
        "c6dcff",
        "f8c6cd",
        "cee7b4",
        "ffdaef",
        "ffbc91",
      ][i],
    ],
  }).toDataUri(),
);
export const avatarCount = faces.length;
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: "fc-avatar",
  template:
    '<img [src]="faces[id()]" [width]="size()" [height]="size()" alt="">',
  styles: "img{border-radius:50%;display:block}",
})
export class Avatar {
  faces = faces;
  id = input.required<number>();
  size = input(42);
}
