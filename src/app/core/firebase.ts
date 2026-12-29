import { Injectable } from "@angular/core";
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  browserSessionPersistence,
  connectAuthEmulator,
} from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

@Injectable({ providedIn: "root" })
export class LocalFirebase {
  private app = initializeApp({
    projectId: "demo-firechat",
    apiKey: "demo-firechat",
    authDomain: "localhost",
  });
  readonly auth = initializeAuth(this.app, {
    persistence: browserSessionPersistence,
  });
  readonly db = getFirestore(this.app);
  constructor() {
    connectAuthEmulator(this.auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
    connectFirestoreEmulator(this.db, "127.0.0.1", 8181);
  }
}
