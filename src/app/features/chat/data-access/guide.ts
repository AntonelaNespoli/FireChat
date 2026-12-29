import { inject, Injectable, signal, DestroyRef } from "@angular/core";
import {
  collection,
  query,
  limit,
  orderBy,
  documentId,
  onSnapshot,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { LocalFirebase } from "../../../core/firebase";
import { Session } from "../../../core/session";
import { topics, type Topic } from "../flaming/flow";
@Injectable()
export class Guide {
  private ref = collection(
    inject(LocalFirebase).db,
    "users",
    inject(Session).current()!.uid,
    "botInteractions",
  );
  entries = signal<Topic[]>([]);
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
        // Older sessions may contain repeated questions and restart markers.
        const seen = new Set<Topic>();
        for (const d of snap.docs.reverse()) {
          const topic = d.get("topic");
          if (topics.includes(topic)) seen.add(topic);
        }
        this.entries.set([...seen]);
        this.busy.set(
          snap.metadata.hasPendingWrites || snap.metadata.fromCache,
        );
      },
      () => this.failed.set(true),
    );
    inject(DestroyRef).onDestroy(stop);
  }
  async choose(topic: Topic) {
    if (this.busy() || this.entries().includes(topic)) return;
    this.failed.set(false);
    this.busy.set(true);
    try {
      await setDoc(doc(this.ref, topic), {
        topic,
        createdAt: serverTimestamp(),
      });
    } catch {
      this.failed.set(true);
    }
  }
}
