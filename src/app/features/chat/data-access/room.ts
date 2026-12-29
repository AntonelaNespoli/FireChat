import {
  inject,
  Injectable,
  InjectionToken,
  signal,
  DestroyRef,
  computed,
} from "@angular/core";
import {
  collection,
  query,
  limit,
  orderBy,
  documentId,
  onSnapshot,
  doc,
  getDocsFromServer,
  serverTimestamp,
  startAfter,
  setDoc,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { LocalFirebase } from "../../../core/firebase";
import { Session, Profile } from "../../../core/session";

export const ROOM_ID = new InjectionToken<string>("private room id");
const pageSize = 30;
// Keep Firestore snapshots out of the view model.
function unpack(s: QueryDocumentSnapshot) {
  const d = s.data({ serverTimestamps: "estimate" });
  return {
    id: s.id,
    senderId: String(d.senderId),
    event: d.event as "join" | "leave" | undefined,
    text: String(d.text ?? ""),
    date: d.createdAt.toDate() as Date,
    pending: s.metadata.hasPendingWrites,
  };
}
@Injectable()
export class Room {
  private db = inject(LocalFirebase).db;
  private session = inject(Session);
  readonly id = inject(ROOM_ID, { optional: true });
  private ref = collection(
    this.db,
    this.id ? "rooms/" + this.id + "/messages" : "messages",
  );
  private latest = query(
    this.ref,
    orderBy("createdAt", "desc"),
    orderBy(documentId(), "desc"),
    limit(pageSize),
  );
  private oldest?: QueryDocumentSnapshot;
  private profiles = signal(new Map<string, Profile>());
  private destroy = inject(DestroyRef);
  private subscriptions = new Map<string, () => void>();
  private documents = signal(new Map<string, ReturnType<typeof unpack>>());
  private queue = Promise.resolve();
  failed = signal(false);
  loading = signal(true);
  more = signal(false);
  paging = signal(false);
  unread = signal(0);
  hidden = false;
  messages = computed(() =>
    Array.from(this.documents().values())
      .map((data) => {
        const mine = data.senderId === this.session.current()?.uid;
        return {
          ...data,
          author: this.profile(data.senderId),
          mine,
        };
      })
      .sort(
        (a, b) => a.date.getTime() - b.date.getTime() || (a.id < b.id ? -1 : 1),
      ),
  );
  constructor() {
    const stop = onSnapshot(
      this.latest,
      { includeMetadataChanges: true },
      (snap) => {
        if (snap.metadata.fromCache && !snap.metadata.hasPendingWrites) return;
        this.queue = this.queue
          .then(async () => {
            const previous = this.documents();
            let batch = snap.docs;
            const received = [...batch];
            // Fill the gap if the listener resumed beyond the last known window.
            while (
              previous.size &&
              batch.length === pageSize &&
              !batch.some((d) => previous.has(d.id))
            ) {
              batch = (
                await getDocsFromServer(
                  query(this.latest, startAfter(batch.at(-1)!)),
                )
              ).docs;
              received.push(...batch);
            }
            if (
              !this.oldest &&
              batch.length &&
              !snap.metadata.hasPendingWrites
            ) {
              this.oldest = batch.at(-1);
              this.more.set(batch.length === pageSize);
            }
            if (this.hidden && !this.loading())
              this.unread.update(
                (n) =>
                  n +
                  received.filter(
                    (d) =>
                      !previous.has(d.id) &&
                      d.get("senderId") !== this.session.current()?.uid,
                  ).length,
              );
            this.merge(received);
            this.loading.set(false);
          })
          .catch(() => this.failed.set(true));
      },
      () => this.failed.set(true),
    );
    this.destroy.onDestroy(() => {
      stop();
      for (const unsubscribe of this.subscriptions.values()) unsubscribe();
    });
  }
  private merge(batch: QueryDocumentSnapshot[]) {
    const next = new Map(this.documents());
    for (const d of batch) {
      next.set(d.id, unpack(d));
      this.watchProfile(d.get("senderId"));
    }
    this.documents.set(next);
  }
  profile(uid: string) {
    return uid === this.session.current()?.uid
      ? this.session.current()
      : this.profiles().get(uid);
  }
  watchProfile(uid: string) {
    if (
      this.destroy.destroyed ||
      this.subscriptions.has(uid) ||
      uid === this.session.current()?.uid
    )
      return;
    const unsubscribe = onSnapshot(
      doc(this.db, "users", uid),
      (p) => {
        if (p.exists())
          this.profiles.update((old) =>
            new Map(old).set(uid, {
              uid,
              username: p.get("username"),
              avatarId: p.get("avatarId"),
            }),
          );
      },
      () => {
        this.subscriptions.delete(uid);
        this.failed.set(true);
      },
    );
    this.subscriptions.set(uid, unsubscribe);
  }
  async earlier() {
    if (!this.oldest || !this.more() || this.paging()) return;
    this.paging.set(true);
    try {
      const page = await getDocsFromServer(
        query(this.latest, startAfter(this.oldest)),
      );
      this.oldest = page.docs.at(-1);
      this.more.set(page.size === pageSize);
      this.merge(page.docs);
    } catch {
      this.failed.set(true);
    } finally {
      this.paging.set(false);
    }
  }
  send(text: string) {
    return setDoc(doc(this.ref), {
      senderId: this.session.current()!.uid,
      text,
      createdAt: serverTimestamp(),
    });
  }
}
