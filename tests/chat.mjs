import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
const url = process.env.CHAT_URL || "http://localhost:4200";
const name = (p, label) => p.getByRole("button", { name: label });
async function enter(p, alias) {
  await p.goto(url);
  await p.getByRole("textbox").fill(alias);
  await name(p, "Entrar al chat").click();
  await p.locator("fc-composer input").waitFor();
}
test("Independent sessions, live replies, refresh, private guide and sign-out", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 860 },
  });
  const a = await ctx.newPage(),
    b = await ctx.newPage();
  const errors = [];
  for (const p of [a, b]) {
    p.setDefaultTimeout(8000);
    p.on("pageerror", (err) => errors.push(err.message));
    p.on("request", (r) => {
      if (
        /^https?:/.test(r.url()) &&
        !["127.0.0.1", "localhost"].includes(new URL(r.url()).hostname)
      )
        errors.push(new URL(r.url()).hostname);
    });
  }
  if (process.env.SHOTS) {
    await a.goto(url);
    await a.waitForTimeout(500);
    await a.screenshot({ path: "/tmp/welcome.png" });
  }
  await enter(a, "Luna");
  await enter(b, "Vera");
  const id = Date.now();
  for (const [from, to, msg] of [
    [a, b, "Hola " + id],
    [b, a, "¡Buen día! " + id],
  ]) {
    const input = from.locator("fc-composer input");
    await input.fill(msg);
    await input.press("Enter");
    await expect(to.locator(".row:not(.mine)").getByText(msg)).toHaveCount(1);
  }
  const remote = b
    .locator("fc-bubble")
    .filter({ hasText: "Hola " + id })
    .locator("fc-avatar img");
  const local = a.locator(".profile img");
  const before = await local.getAttribute("src");
  await expect(remote).toHaveAttribute("src", before);
  await name(a, /Editar avatar/).click();
  await expect(local).not.toHaveAttribute("src", before);
  await expect(remote).toHaveAttribute("src", await local.getAttribute("src"));
  await a.reload();
  await expect(a.locator(".mine").getByText("Hola " + id)).toHaveCount(1);
  if (process.env.SHOTS) await a.screenshot({ path: "/tmp/general.png" });
  await name(a, "Flaming").click();
  await name(a, "¿Cómo funciona esto?").click();
  await expect(a.getByText(/Abrí FireChat/)).toBeVisible();
  if (process.env.SHOTS) await a.screenshot({ path: "/tmp/bot.png" });
  await name(b, "Flaming").click();
  await expect(name(b, "¿Cómo funciona esto?")).toBeEnabled();
  await expect(b.getByText(/Abrí FireChat/)).toHaveCount(0);
  await a.reload();
  await name(a, "Flaming").click();
  await expect(a.getByText(/Abrí FireChat/)).toBeVisible();
  await name(a, "English").click();
  await expect(a.getByText(/Open FireChat/)).toBeVisible();
  await expect(name(a, "How does this work?")).toHaveCount(0);
  const choices = a.locator(".choices button");
  await expect(choices.first()).toHaveText("Who are you?");
  for (let i = 10; i > 0; i--) {
    const button = choices.first();
    await expect(button).toBeEnabled();
    const question = await button.innerText();
    await button.click();
    await expect(choices.filter({ hasText: question })).toHaveCount(0);
  }
  await expect(a.getByText(/Guide complete/)).toBeVisible();
  await expect(a.locator("fc-flaming .mine")).toHaveCount(11);
  await expect(a.getByText("Who is in my room?")).toBeVisible();
  await expect(a.getByText(/onSnapshot/)).toBeVisible();
  await name(a, "Sign out").click();
  const modal = a.getByRole("dialog");
  await expect(modal).toBeVisible();
  await a.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await name(a, "Sign out").click();
  await name(modal, "Cancel").click();
  await expect(modal).toBeHidden();
  await name(a, "Sign out").click();
  await name(modal, "Sign out").click();
  await expect(name(a, "Enter chat")).toBeVisible();
  await expect(name(b, "Flaming")).toBeVisible();
  await b.setViewportSize({ width: 375, height: 812 });
  await name(b, "Volver").click();
  await name(b, "Sala general").click();
  await expect(b.locator("fc-composer input")).toBeVisible();
  if (process.env.SHOTS) await b.screenshot({ path: "/tmp/mobile.png" });
  expect(errors).toEqual([]);
});

test("Language choice is explicit and local connection errors are actionable", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.route("http://127.0.0.1:9099/**", (route) => route.abort());
  await page.goto(url);
  await expect(name(page, "Español")).toHaveAttribute("aria-pressed", "true");
  await name(page, "English").click();
  await name(page, "English").click();
  await expect(name(page, "English")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(name(page, "English")).toHaveAttribute("aria-pressed", "true");
  await name(page, "Español").click();
  await page.getByRole("textbox").fill("Luna");
  await name(page, "Entrar al chat").click();
  await expect(page.getByRole("alert")).toContainText("npm run emulators");
  await expect(page.getByRole("textbox")).toHaveValue("Luna");
});

test("Private room invitations, live roster, messages and deletion", async (t) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  t.after(() => browser.close());
  const ctx = await browser.newContext();
  const a = await ctx.newPage(),
    b = await ctx.newPage();
  const errors = [];
  for (const p of [a, b]) {
    p.setDefaultTimeout(6000);
    p.on("pageerror", (error) => errors.push(error.message));
  }
  await Promise.all([enter(a, "Luna"), enter(b, "Vera")]);
  await name(a, /Crear sala/).click();
  await a.getByLabel("Nombre de la sala").fill("Club de medianoche");
  await name(a, "Océano").click();
  await a.locator("dialog[open] .primary").click();
  const ticket = a.locator(".welcome code");
  await expect(ticket).toHaveText(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
  const code = await ticket.innerText();
  if (process.env.SHOTS) await a.screenshot({ path: "/tmp/wroom.png" });
  await a.locator(".count").click();
  const roster = a.getByRole("dialog");
  await expect(roster.getByRole("listitem")).toHaveCount(1);
  await name(b, /Unirme con código/).click();
  await b.getByLabel("Código de invitación").fill(code);
  await b.locator("dialog[open] .primary").click();
  await expect(roster.getByRole("listitem")).toHaveCount(2);
  if (process.env.SHOTS) await a.screenshot({ path: "/tmp/lroom.png" });
  await a.keyboard.press("Escape");
  await expect(a.locator(".event")).toHaveText(/Vera se unió/);
  await expect(b.locator("fc-private-chat .count")).toBeVisible();
  await expect(b.locator("fc-private-chat code")).toHaveCount(0);
  const editor = b.locator("fc-private-chat input");
  await editor.fill("Hola equipo");
  await editor.press("Enter");
  await expect(a.locator("fc-private-chat .bubble")).toContainText(
    "Hola equipo",
  );
  await b.reload();
  await name(b, /Club de medianoche/).click();
  await expect(b.locator(".event")).toHaveCount(1);
  await name(b, "Opciones de sala").click();
  await name(b, "Abandonar sala").click();
  await b.locator("dialog[open] .primary").click();
  await expect(a.locator(".event").last()).toContainText("Vera abandonó");
  await expect(b.locator("fc-private-chat")).toHaveCount(0);
  await name(b, /Unirme con código/).click();
  await b.getByLabel("Código de invitación").fill(code);
  await b.locator("dialog[open] .primary").click();
  await expect(b.locator("fc-private-chat .bubble")).toContainText(
    "Hola equipo",
  );
  await b.setViewportSize({ width: 375, height: 812 });
  await b.locator(".count").click();
  if (process.env.SHOTS) await b.screenshot({ path: "/tmp/mroom.png" });
  await expect(b.getByRole("dialog").locator("li")).toHaveCount(2);
  await name(a, "Opciones de sala").click();
  await name(a, "Eliminar para todos").click();
  await a.locator("dialog[open] .primary").click();
  await expect(b.locator("fc-private-chat")).toHaveCount(0);
  await expect(b.getByText(/Ya no tenés acceso/)).toBeVisible();
  expect(errors).toEqual([]);
});
