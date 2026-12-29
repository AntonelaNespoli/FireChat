import { FirebaseError } from "firebase/app";
import { Injectable, inject, signal } from "@angular/core";
import { signInAnonymously, signOut } from "firebase/auth";
import {
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { LocalFirebase } from "./firebase";

export interface Profile {
  uid: string;
  username: string;
  avatarId: number;
}
@Injectable({ providedIn: "root" })
export class Session {
  private firebase = inject(LocalFirebase);
  private auth = this.firebase.auth;
  readonly current = signal<Profile | null>(null);
  readonly busy = signal(true);
  readonly error = signal<"offline" | "error" | null>(null);
  private reportError(cause: unknown) {
    const code = cause instanceof FirebaseError ? cause.code : "";
    this.error.set(
      [
        "auth/network-request-failed",
        "unavailable",
        "deadline-exceeded",
      ].includes(code)
        ? "offline"
        : "error",
    );
  }
  constructor() {
    void this.restore();
  }
  private profile(uid: string) {
    return doc(this.firebase.db, "users", uid);
  }
  private async restore() {
    try {
      await this.auth.authStateReady();
      if (this.auth.currentUser) {
        const uid = this.auth.currentUser.uid;
        const result = await getDocFromServer(this.profile(uid));
        if (result.exists())
          this.current.set({
            uid,
            username: result.get("username"),
            avatarId: result.get("avatarId"),
          });
      }
    } catch (cause) {
      this.reportError(cause);
    } finally {
      this.busy.set(false);
    }
  }
  async enter(username: string, avatarId: number) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set(null);
    try {
      const { uid } =
        this.auth.currentUser ?? (await signInAnonymously(this.auth)).user;
      const ref = this.profile(uid);
      const existing = await getDocFromServer(ref);
      if (existing.exists()) {
        this.current.set({
          uid,
          username: existing.get("username"),
          avatarId: existing.get("avatarId"),
        });
        return;
      }
      await setDoc(ref, { username, avatarId, createdAt: serverTimestamp() });
      this.current.set({ uid, username, avatarId });
    } catch (cause) {
      this.reportError(cause);
    } finally {
      this.busy.set(false);
    }
  }
  async changeAvatar(avatarId: number) {
    const user = this.current();
    if (!user) return;
    try {
      await updateDoc(this.profile(user.uid), { avatarId });
      if (this.current()?.uid === user.uid)
        this.current.set({ ...user, avatarId });
    } catch (cause) {
      this.reportError(cause);
    }
  }
  async leave() {
    await signOut(this.auth);
    this.current.set(null);
    this.error.set(null);
  }
}
