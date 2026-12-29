import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  signal,
} from "@angular/core";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { LocalFirebase } from "../../../core/firebase";
import { Session } from "../../../core/session";

export interface PrivateRoom {
  id: string;
  name: string;
  owner: string;
  members: string[];
  avatar: number;
}
type Command =
  | { action: "create"; name: string; avatar: number }
  | { action: "join"; code: string }
  | { action: "leave" | "delete"; id: string }
  | { action: "logout" };

@Injectable()
export class PrivateRooms {
  private firebase = inject(LocalFirebase);
  private session = inject(Session);
  readonly uid = this.session.current()!.uid;
  private call = httpsCallable<Command, string | null>(
    this.firebase.functions,
    "manageRoom",
  );
  readonly list = signal<PrivateRoom[]>([]);
  readonly selected = signal<string | null>(null);
  readonly active = computed(() =>
    this.list().find((r) => r.id === this.selected()),
  );
  readonly closing = computed(
    () => this.list().filter((r) => r.members.length === 1).length,
  );
  readonly busy = signal(false);
  readonly failed = signal(false);
  readonly removed = signal(false);

  constructor() {
    const mine = query(
      collection(this.firebase.db, "rooms"),
      where("members", "array-contains", this.uid),
    );
    const stop = onSnapshot(
      mine,
      (snap) => {
        const previous = this.active();
        this.list.set(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }) as PrivateRoom)
            .sort((a, b) => a.name.localeCompare(b.name)),
        );
        if (previous && !this.active()) {
          this.selected.set(null);
          this.removed.set(true);
        }
      },
      () => this.failed.set(true),
    );
    inject(DestroyRef).onDestroy(stop);
  }
  async run(command: Command) {
    if (this.busy()) return;
    this.busy.set(true);
    this.failed.set(false);
    try {
      const { data } = await this.call(command);
      if (command.action === "logout") await this.session.leave();
      return data;
    } catch (error) {
      this.failed.set(true);
      throw error;
    } finally {
      this.busy.set(false);
    }
  }
}
