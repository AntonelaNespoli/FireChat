import { inject, Injectable, signal, DestroyRef } from "@angular/core";
import {
  collection,
  query,
  limit,
  orderBy,
  documentId,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { LocalFirebase } from "../../../core/firebase";
import { Session } from "../../../core/session";
import type { Topic } from "../flaming/flow";
@Injectable()
export class Guide {
  private ref = collection(
    inject(LocalFirebase).db,
    "users",
    inject(Session).current()!.uid,
    "botInteractions",
  );
  entries = signal<{ id: string; topic: Topic }[]>([]);
  failed = signal(false);
  busy = signal(true);
  constructor() {
    const stop = onSnapshot(
      query(
        this.ref,
        orderBy("createdAt", "desc"),
        orderBy(documentId(), "desc"),
        limit(30),
      ),
      { includeMetadataChanges: true },
      (snap) => {
        this.entries.set(
          snap.docs.reverse().map((d) => ({ id: d.id, topic: d.get("topic") })),
        );
        this.busy.set(
          snap.metadata.hasPendingWrites || snap.metadata.fromCache,
        );
      },
      () => this.failed.set(true),
    );
    inject(DestroyRef).onDestroy(stop);
  }
  async choose(topic: Topic) {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await addDoc(this.ref, { topic, createdAt: serverTimestamp() });
    } catch {
      this.failed.set(true);
    }
  }
}
