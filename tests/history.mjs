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

test("Pagination and unread counts across multiple Firestore windows", async (t) => {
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
  async function publishBatch(marker) {
    const batch = writeBatch(db);
    for (let i = 0; i < 65; i++)
      batch.set(doc(ref), {
        senderId: user.uid,
        text: marker + i,
        createdAt: serverTimestamp(),
      });
    await batch.commit();
  }
  const marker = "page-" + Date.now() + "-";
  await publishBatch(marker);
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

  await page.getByRole("button", { name: /Flaming/ }).click();
  // A duplicate tab inherits the same session. Its messages must not increment the badge.
  const popup = page.waitForEvent("popup");
  await page.evaluate(() => {
    window.open(location.href);
  });
  const sameUser = await popup;
  const editor = sameUser.locator("fc-composer input");
  const own = "own-" + Date.now();
  await editor.fill(own, { timeout: 8000 });
  await sameUser.getByRole("button", { name: "Enviar" }).click();
  await expect(
    page.locator("fc-messages .mine").filter({ hasText: own }),
  ).toHaveCount(1);
  await sameUser.close();
  // One atomic write moves the entire live window past the last known message.
  const incoming = "incoming-" + Date.now() + "-";
  await publishBatch(incoming);
  const general = page.getByRole("button", { name: /Sala general/ });
  await expect(general.locator("em")).toHaveText("65");
  await general.click();
  await page.getByRole("button", { name: "Mensajes nuevos" }).click();
  await expect(general.locator("em")).toHaveCount(0);
  await expect(
    page.locator("fc-bubble").filter({ hasText: incoming }),
  ).toHaveCount(65);
});
