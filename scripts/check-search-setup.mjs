import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "node-html-parser";

const root = new URL("../dist/", import.meta.url);
const routes = ["", "career-consultation", "mock-interview"];
for (const language of ["", "en"]) {
  for (const route of routes) {
    const file = join(language, route, "index.html");
    const page = parse(readFileSync(new URL(file, root), "utf8"));
    const adapter = page.querySelectorAll("script").find(script => script.textContent.includes("__siteMetricsStarted"));
    const checks = {
      metrika: /"yandexId":"[1-9]\d*"/.test(adapter?.textContent ?? ""),
      googleAnalytics: /"googleId":"G-[A-Z0-9]+"/.test(adapter?.textContent ?? ""),
      yandexVerification: !!page.querySelector('meta[name="yandex-verification"]')?.getAttribute("content"),
      googleVerification: !!page.querySelector('meta[name="google-site-verification"]')?.getAttribute("content"),
    };
    console.info(file, checks);
    // Верификация через DNS не видна в HTML. Проверяем только явно запрошенные настройки.
    if (process.argv.includes("--require-metrika") && !checks.metrika) process.exitCode = 1;
  }
}
