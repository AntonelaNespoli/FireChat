import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
  signal,
  viewChild,
  ElementRef,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PrivateRooms } from "../data-access/private-rooms";
import { roomLabels } from "./labels";
import { FirebaseError } from "firebase/app";
@Component({
  selector: "fc-room-picker",
  imports: [FormsModule],
  templateUrl: "./room-picker.html",
  styleUrls: ["./dialog.css", "./room-picker.css"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoomPicker {
  t = roomLabels();
  rooms = inject(PrivateRooms);
  selected = output<string>();
  dialog = viewChild.required<ElementRef<HTMLDialogElement>>("modal");
  creating = signal(true);
  error = signal("");
  name = "";
  code = "";
  avatar = 0;
  open(create: boolean) {
    this.creating.set(create);
    this.name = this.code = "";
    this.avatar = 0;
    this.error.set("");
    this.dialog().nativeElement.showModal();
  }
  async submit() {
    const name = this.name.trim(),
      code = this.code.toUpperCase().replace(/[\s-]/g, "");
    if (this.creating() ? !name : !code) return;
    this.error.set("");
    try {
      const id = await this.rooms.run(
        this.creating()
          ? { action: "create", name, avatar: this.avatar }
          : { action: "join", code },
      );
      if (id) {
        this.dialog().nativeElement.close();
        this.selected.emit(id);
      }
    } catch (e) {
      const reason = e instanceof FirebaseError ? e.code : "";
      this.error.set(
        reason === "functions/resource-exhausted"
          ? this.t().slow
          : reason === "functions/permission-denied" && !this.creating()
            ? this.t().invalid
            : this.t().error,
      );
    }
  }
}
