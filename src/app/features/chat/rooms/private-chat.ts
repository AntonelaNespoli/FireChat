import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { doc, onSnapshot } from "firebase/firestore";
import { LocalFirebase } from "../../../core/firebase";
import { Avatar } from "../../../shared/ui/avatar";
import { Icon } from "../../../shared/ui/icon";
import { Room, ROOM_ID } from "../data-access/room";
import { PrivateRooms } from "../data-access/private-rooms";
import { MessageList } from "../message-list";
import { Composer } from "../composer";
import { roomLabels } from "./labels";

type Panel = "members" | "options" | "inviteTitle" | "abandon" | "remove";
@Component({
  selector: "fc-private-chat",
  imports: [NgTemplateOutlet, Avatar, Icon, MessageList, Composer],
  providers: [
    Room,
    { provide: ROOM_ID, useFactory: () => inject(PrivateRooms).active()!.id },
  ],
  templateUrl: "./private-chat.html",
  styleUrls: ["./dialog.css", "./private-chat.css"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivateChat {
  back = output<void>();
  t = roomLabels();
  rooms = inject(PrivateRooms);
  feed = inject(Room);
  current = computed(() =>
    this.rooms.list().find((r) => r.id === this.feed.id),
  );
  owner = computed(() => this.current()?.owner === this.rooms.uid);
  panel = signal<Panel>("options");
  modal = viewChild<ElementRef<HTMLDialogElement>>("modal");
  code = signal("");
  copyState = signal<"copy" | "copied" | "manual">("copy");
  error = signal(false);
  codeError = signal(false);
  constructor() {
    const db = inject(LocalFirebase).db;
    if (this.owner()) {
      const stop = onSnapshot(
        doc(db, "roomSecrets", this.feed.id!),
        (snap) =>
          this.code.set(snap.get("code")?.match(/.{4}/g)?.join("-") ?? ""),
        () => this.codeError.set(true),
      );
      inject(DestroyRef).onDestroy(stop);
    }
    effect(() => {
      for (const uid of this.current()?.members ?? [])
        this.feed.watchProfile(uid);
    });
  }
  open(panel: Panel) {
    this.panel.set(panel);
    this.error.set(false);
    this.copyState.set("copy");
    const element = this.modal()?.nativeElement;
    if (element && !element.open) element.showModal();
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(this.code());
      this.copyState.set("copied");
      setTimeout(() => this.copyState.set("copy"), 2000);
    } catch {
      this.copyState.set("manual");
    }
  }
  async exit() {
    try {
      await this.rooms.run({
        action: this.panel() === "remove" ? "delete" : "leave",
        id: this.feed.id!,
      });
    } catch {
      this.error.set(true);
    }
  }
}
