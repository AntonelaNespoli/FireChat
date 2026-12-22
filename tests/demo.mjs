import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

for (const width of [1280, 375]) {
  test("Local demo at " + width, async (t) => {
    const server = createServer(async (req, res) => {
      try {
        const path = new URL(req.url, "http://localhost").pathname;
        const file = path === "/" ? "/index.html" : path;
        const data = await readFile("dist/firechat/browser" + file);
        res.setHeader(
          "Content-Type",
          {
            ".html": "text/html",
            ".js": "text/javascript",
            ".css": "text/css",
            ".svg": "image/svg+xml",
            ".woff2": "font/woff2",
          }[extname(file)] || "application/octet-stream",
        );
        res.end(data);
      } catch {
        res.writeHead(404).end();
      }
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    t.after(() => server.close());
    const origin = "http://127.0.0.1:" + server.address().port;
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
    });
    t.after(() => browser.close());
    const p = await browser.newPage({ viewport: { width, height: 820 } });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().startsWith("http") && !r.url().startsWith(origin + "/"))
        errors.push(r.url());
    });
    await p.goto(origin);
    const button = (name) => p.getByRole("button", { name, exact: true });
    const input = p.getByRole("textbox", { name: "Mensaje" });
    await input.waitFor();
    await p.evaluate(() => document.fonts.ready);
    if (process.env.SCREENSHOTS)
      await p.screenshot({ path: "/tmp/fc" + width + ".png" });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await input.fill("  ");
    await expect(button("Enviar")).toBeDisabled();
    await input.fill("");
    await button("Emojis").click();
    await button("😊").click();
    await expect(input).toHaveValue("😊");
    await input.fill("Hola desde la demo");
    await input.press("Enter");
    await p.getByRole("log").getByText("¡Hola! ¿Cómo va? 👋").waitFor();
    await button("Cambiar tema").click();
    await expect(button("Cambiar tema")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    if (width < 740) await button("Ver chats").click();
    await p.getByRole("searchbox").fill("rios");
    await p.getByText("Emilia Ríos").click();
    await expect(p.getByText("Hola desde la demo")).toHaveCount(0);
    await button("Reiniciar demo").click();
    await button("Reiniciar").click();
    await p
      .getByRole("log")
      .getByText("¿La usamos para la guía de la Patagonia?")
      .waitFor();
    await expect(p.getByText("Hola desde la demo")).toHaveCount(0);
    assert.deepEqual(errors, []);
  });
}
