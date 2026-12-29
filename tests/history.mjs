import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { initializeApp, deleteApp } from "firebase/app";
import { connectAuthEmulator, getAuth, signInAnonymously } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  setDoc,
  doc,
  collection,
  serverTimestamp,
  writeBatch,
  terminate,
  getDocs,
  query,
  limit,
} from "firebase/firestore";

test("Emulator rules and stable pagination for simultaneous messages", async (t) => {
  const app = initializeApp({
    projectId: "demo-firechat",
    apiKey: "demo-firechat",
  });
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8181);
  t.after(async () => {
    await terminate(db);
    await deleteApp(app);
  });
  const ref = collection(db, "messages");
  await expect(getDocs(query(ref, limit(30)))).rejects.toMatchObject({
    code: "permission-denied",
  });
  const { user } = await signInAnonymously(auth);
  await setDoc(doc(db, "users", user.uid), {
    username: "Sol",
    avatarId: 1,
    createdAt: serverTimestamp(),
  });
  await expect(
    setDoc(doc(ref), {
      senderId: "other",
      text: "test",
      createdAt: serverTimestamp(),
    }),
  ).rejects.toMatchObject({ code: "permission-denied" });
  await expect(
    getDocs(query(collection(db, "users/other/botInteractions"), limit(30))),
  ).rejects.toMatchObject({ code: "permission-denied" });
  const batch = writeBatch(db);
  const marker = "page-" + Date.now() + "-";
  for (let i = 0; i < 65; i++)
    batch.set(doc(ref), {
      senderId: user.uid,
      text: marker + i,
      createdAt: serverTimestamp(),
    });
  await batch.commit();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(process.env.CHAT_URL || "http://localhost:4200");
  await page.getByRole("textbox").fill("Luz");
  await page.getByText("Entrar al chat").click();
  const rows = page.locator("fc-bubble").filter({ hasText: marker });
  await expect(rows).toHaveCount(30);
  await page.getByText("Cargar anteriores").click();
  await expect(rows).toHaveCount(60);
  await page.getByText("Cargar anteriores").click();
  await expect(rows).toHaveCount(65);
  expect(new Set(await rows.allTextContents()).size).toBe(65);
});
