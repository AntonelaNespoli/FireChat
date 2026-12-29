import { test } from "node:test";
import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, connectAuthEmulator, signInAnonymously } from "firebase/auth";
import {
  getFunctions,
  connectFunctionsEmulator,
  httpsCallable,
} from "firebase/functions";
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  collection,
  query,
  limit,
  getDoc,
  getDocs,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

async function guest(t, username) {
  const app = initializeApp(
    { projectId: "demo-firechat", apiKey: "demo-firechat" },
    username,
  );
  t.after(() => deleteApp(app));
  const auth = getAuth(app),
    db = getFirestore(app),
    fn = getFunctions(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8181);
  connectFunctionsEmulator(fn, "127.0.0.1", 5001);
  const {
    user: { uid },
  } = await signInAnonymously(auth);
  await setDoc(doc(db, "users", uid), {
    username,
    avatarId: 1,
    createdAt: serverTimestamp(),
  });
  return {
    db,
    uid,
    call: async (action, args = {}) =>
      (await httpsCallable(fn, "manageRoom")({ action, ...args })).data,
    read: (path, id) => getDoc(doc(db, path, id)),
    history: (id) =>
      getDocs(query(collection(db, "rooms", id, "messages"), limit(30))),
  };
}
test("Private rooms enforce membership, owner privileges and atomic departures", async (t) => {
  const [a, b, c] = await Promise.all(
    ["Sol", "Luz", "Rio"].map((n) => guest(t, n)),
  );
  const id = await a.call("create", { name: "Aurora", avatar: 0 });
  const code = (await a.read("roomSecrets", id)).get("code");
  await assert.rejects(c.history(id), { code: "permission-denied" });
  await assert.rejects(c.read("rooms", id), { code: "permission-denied" });
  await b.call("join", { code });
  await b.call("join", { code });
  assert.equal((await b.history(id)).size, 1);
  await assert.rejects(b.read("roomSecrets", id), {
    code: "permission-denied",
  });
  await assert.rejects(b.call("delete", { id }), {
    code: "functions/permission-denied",
  });
  await assert.rejects(
    setDoc(doc(collection(b.db, "rooms", id, "messages")), {
      senderId: b.uid,
      event: "leave",
      createdAt: serverTimestamp(),
    }),
    { code: "permission-denied" },
  );
  await a.call("logout");
  assert.deepEqual((await b.read("rooms", id)).get("members"), [b.uid]);
  await assert.rejects(a.history(id), { code: "permission-denied" });
  await c.call("join", { code });
  await Promise.all([b, c].map((g) => g.call("leave", { id })));
  await assert.rejects(c.call("join", { code }), {
    code: "functions/permission-denied",
  });
});
